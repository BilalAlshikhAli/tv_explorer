import "dotenv/config"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

const DEFAULT_PROFILE = {
  firstName: "Max",
  lastName: "Mustermann",
  street: "Musterstraße 1",
  zip: "12345",
  city: "Berlin",
  country: "Deutschland",
  avatarKind: "avatar",
  avatarValue: "🦊",
}

const DEFAULT_GENRES = ["Drama", "Comedy", "Science-Fiction", "Thriller"]

type TvMazeSearchResult = Array<{
  show: {
    id: number;
    name: string;
    image: { medium: string } | null;
  };
}>

// Nutzer per SEED_USER_EMAIL wählen, sonst den ältesten Nutzer nehmen
async function getSeedUser(): Promise<{ id: string; email: string }> {
  const email = process.env.SEED_USER_EMAIL

  const rows = email
    ? await sql`SELECT id, email FROM neon_auth."user" WHERE email = ${email}`
    : await sql`SELECT id, email FROM neon_auth."user" ORDER BY "createdAt" LIMIT 1`

  const user = rows[0]
  if (!user) {
    throw new Error(
      email
        ? `Kein Nutzer mit der E-Mail ${email} gefunden.`
        : "Keine Nutzer vorhanden. Registriere dich zuerst in der App."
    )
  }

  return { id: user.id as string, email: user.email as string }
}

async function seedWatchlist(userId: string) {
  const response = await fetch(
    "https://api.tvmaze.com/search/shows?q=Breaking%20Bad"
  )

  if (!response.ok) {
    throw new Error("Breaking Bad konnte nicht von TVMaze geladen werden.")
  }

  const results = (await response.json()) as TvMazeSearchResult
  const show = results[0]?.show

  if (!show) {
    throw new Error("Keine TVMaze-Daten für Breaking Bad gefunden.")
  }

  await sql`
    INSERT INTO watchlist (name, show_id, image, user_id)
    VALUES (${show.name}, ${show.id}, ${show.image?.medium ?? null}, ${userId})
    ON CONFLICT (user_id, show_id) DO NOTHING
  `
}

async function seedProfile(userId: string) {
  const p = DEFAULT_PROFILE

  // Profil und Genres gemeinsam: entweder beides oder nichts.
  // ON CONFLICT DO NOTHING → vorhandene Daten werden nie überschrieben.
  await sql.transaction([
    sql`
      INSERT INTO user_profile
        (user_id, first_name, last_name, street, zip, city, country, avatar_kind, avatar_value)
      VALUES
        (${userId}, ${p.firstName}, ${p.lastName}, ${p.street}, ${p.zip}, ${p.city}, ${p.country}, ${p.avatarKind}, ${p.avatarValue})
      ON CONFLICT (user_id) DO NOTHING
    `,
    sql`
      INSERT INTO user_genre (user_id, genre)
      SELECT ${userId}, unnest(${DEFAULT_GENRES}::text[])
      ON CONFLICT (user_id, genre) DO NOTHING
    `,
  ])
}

async function seed() {
  if (process.env.VERCEL) return

  const user = await getSeedUser()
  console.log(`Seed für Nutzer ${user.email} …`)

  await seedWatchlist(user.id)
  await seedProfile(user.id)

  console.log("Seed fertig ✔")
}

seed().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
