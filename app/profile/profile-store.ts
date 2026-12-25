import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export type AvatarState =
  | { kind: "avatar"; emoji: string }
  | { kind: "photo"; url: string };

export type PersonalData = {
  firstName: string | null;
  lastName: string | null;
  street: string | null;
  zip: string | null;
  city: string | null;
  country: string | null;
};

export type Profile = PersonalData & {
  avatar: AvatarState;
  preferredGenres: string[];
  // Login-Informationen aus neon_auth (nur lesen)
  email: string;
  name: string;
  memberSince: Date;
  lastLogin: Date | null;
};

export const DEFAULT_AVATAR: AvatarState = { kind: "avatar", emoji: "🦊" };

function toAvatar(kind: string | null, value: string | null): AvatarState {
  if (kind === "photo" && value) return { kind: "photo", url: value };
  if (kind === "avatar" && value) return { kind: "avatar", emoji: value };
  return DEFAULT_AVATAR;
}

function fromAvatar(avatar: AvatarState): { kind: string; value: string } {
  return avatar.kind === "photo"
    ? { kind: "photo", value: avatar.url }
    : { kind: "avatar", value: avatar.emoji };
}

/**
 * Lädt alles für die Profilseite in einer Abfrage.
 * LEFT JOIN: Nutzer ohne user_profile-Zeile bekommen null-Felder statt gar nichts.
 */
export async function getProfile(userId: string): Promise<Profile | null> {
  const rows = await sql`
    SELECT
      u.email,
      u.name,
      u."createdAt" AS member_since,
      p.first_name, p.last_name, p.street, p.zip, p.city, p.country,
      p.avatar_kind, p.avatar_value,
      COALESCE(
        (SELECT array_agg(g.genre ORDER BY g.genre) FROM user_genre g WHERE g.user_id = u.id),
        '{}'
      ) AS genres,
      (SELECT max(s."createdAt") FROM neon_auth.session s WHERE s."userId" = u.id) AS last_login
    FROM neon_auth."user" u
    LEFT JOIN user_profile p ON p.user_id = u.id
    WHERE u.id = ${userId}
  `;

  const row = rows[0];
  if (!row) return null;

  return {
    email: row.email,
    name: row.name,
    memberSince: new Date(row.member_since),
    lastLogin: row.last_login ? new Date(row.last_login) : null,
    firstName: row.first_name,
    lastName: row.last_name,
    street: row.street,
    zip: row.zip,
    city: row.city,
    country: row.country,
    avatar: toAvatar(row.avatar_kind, row.avatar_value),
    preferredGenres: row.genres as string[],
  };
}

/** Persönliche Daten speichern (legt das Profil an, falls es noch fehlt). */
export async function savePersonalData(userId: string, data: PersonalData) {
  await sql`
    INSERT INTO user_profile (user_id, first_name, last_name, street, zip, city, country)
    VALUES (${userId}, ${data.firstName}, ${data.lastName}, ${data.street}, ${data.zip}, ${data.city}, ${data.country})
    ON CONFLICT (user_id) DO UPDATE SET
      first_name = EXCLUDED.first_name,
      last_name  = EXCLUDED.last_name,
      street     = EXCLUDED.street,
      zip        = EXCLUDED.zip,
      city       = EXCLUDED.city,
      country    = EXCLUDED.country,
      updated_at = now()
  `;
}

/** Avatar speichern: Emoji oder Foto-URL. */
export async function saveAvatar(userId: string, avatar: AvatarState) {
  const { kind, value } = fromAvatar(avatar);
  await sql`
    INSERT INTO user_profile (user_id, avatar_kind, avatar_value)
    VALUES (${userId}, ${kind}, ${value})
    ON CONFLICT (user_id) DO UPDATE SET
      avatar_kind  = EXCLUDED.avatar_kind,
      avatar_value = EXCLUDED.avatar_value,
      updated_at   = now()
  `;
}

/** Nur die gespeicherten Genres eines Nutzers (leichter als getProfile). */
export async function getUserGenres(userId: string): Promise<string[]> {
  const rows = await sql`SELECT genre FROM user_genre WHERE user_id = ${userId}`;
  return rows.map((row) => row.genre as string);
}

/** Genres komplett ersetzen: alte löschen, neue eintragen – in einer Transaktion. */
export async function saveGenres(userId: string, genres: string[]) {
  await sql.transaction([
    sql`DELETE FROM user_genre WHERE user_id = ${userId}`,
    sql`
      INSERT INTO user_genre (user_id, genre)
      SELECT ${userId}, unnest(${genres}::text[])
      ON CONFLICT DO NOTHING
    `,
  ]);
}
