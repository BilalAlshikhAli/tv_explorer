import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/app/lib/auth/server";
import ProfileAvatar from "./ProfileAvatar";
import { getProfile } from "./profile-store";

const cardClassName =
  "rounded-2xl border border-white/10 bg-white/[0.035] p-6 shadow-[0_12px_35px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-md";

const dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" });
const dateTimeFormat = new Intl.DateTimeFormat("de-DE", {
  dateStyle: "medium",
  timeStyle: "short",
});

// Leere Felder als "—" anzeigen
function orDash(value: string | null | undefined) {
  return value?.trim() ? value : "—";
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-zinc-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-zinc-100">{value}</dd>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  await connection();
  const { data: session } = await auth.getSession();
  if (!session) {
    redirect("/auth/sign-in");
  }

  const profile = await getProfile(session.user.id);
  if (!profile) {
    redirect("/auth/sign-in");
  }

  const zipCity = [profile.zip, profile.city].filter(Boolean).join(" ");
  const hasAddress = profile.street || zipCity || profile.country;

  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Mein Profil</h1>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr_300px]">
        {/* Links: Profilfoto / Avatar */}
        <aside className={cardClassName}>
          <ProfileAvatar initialAvatar={profile.avatar} />
        </aside>

        {/* Mitte: Benutzerdaten */}
        <div className={cardClassName}>
          <h2 className="mb-5 text-lg font-semibold">Persönliche Daten</h2>
          <dl className="grid gap-5 sm:grid-cols-2">
            <Field label="Vorname" value={orDash(profile.firstName)} />
            <Field label="Nachname" value={orDash(profile.lastName)} />
            <div className="sm:col-span-2">
              <Field
                label="Adresse"
                value={
                  hasAddress ? (
                    <>
                      {profile.street && <>{profile.street}<br /></>}
                      {zipCity && <>{zipCity}<br /></>}
                      {profile.country}
                    </>
                  ) : (
                    "—"
                  )
                }
              />
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500">
                Bevorzugte Genres
              </dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {profile.preferredGenres.length === 0 ? (
                  <span className="text-sm text-zinc-500">
                    Noch keine Genres ausgewählt.
                  </span>
                ) : (
                  profile.preferredGenres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full border border-indigo-300/25 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200"
                    >
                      {genre}
                    </span>
                  ))
                )}
              </dd>
            </div>
          </dl>
        </div>

        {/* Rechts: Login-Informationen (aus neon_auth) */}
        <aside className={cardClassName}>
          <h2 className="mb-5 text-lg font-semibold">Login-Informationen</h2>
          <dl className="grid gap-5">
            <Field label="E-Mail" value={profile.email} />
            <Field label="Benutzername" value={orDash(profile.name)} />
            <Field label="Passwort" value="••••••••" />
            <Field
              label="Mitglied seit"
              value={dateFormat.format(profile.memberSince)}
            />
            <Field
              label="Letzter Login"
              value={
                profile.lastLogin ? dateTimeFormat.format(profile.lastLogin) : "—"
              }
            />
          </dl>
        </aside>
      </div>
    </section>
  );
}

function ProfileLoading() {
  return (
    <section>
      <div className="mb-6 h-8 w-40 animate-pulse rounded-lg bg-white/10" />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr_300px]">
        {[1, 2, 3].map((item) => (
          <div key={item} className={`${cardClassName} space-y-4`}>
            <div className="h-6 w-1/2 animate-pulse rounded-md bg-white/10" />
            <div className="h-4 w-full animate-pulse rounded-md bg-white/10" />
            <div className="h-4 w-3/4 animate-pulse rounded-md bg-white/10" />
            <div className="h-4 w-2/3 animate-pulse rounded-md bg-white/10" />
          </div>
        ))}
      </div>
    </section>
  );
}
