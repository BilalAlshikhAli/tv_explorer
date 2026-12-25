import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/app/lib/auth/server";
import ProfileAvatar from "./ProfileAvatar";
import PersonalDataCard from "./PersonalDataCard";
import { getProfile } from "./profile-store";
import { getAllGenresSafe } from "@/app/shows/tvmaze";
import { Field, cardClassName, orDash } from "./profile-ui";

const dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" });
const dateTimeFormat = new Intl.DateTimeFormat("de-DE", {
  dateStyle: "medium",
  timeStyle: "short",
});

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

  // Parallel laden: Profil aus der DB (nicht gecacht, pro Nutzer)
  // und Genre-Auswahl von TVMaze (gecacht, für alle gleich)
  const [profile, availableGenres] = await Promise.all([
    getProfile(session.user.id),
    getAllGenresSafe(),
  ]);
  if (!profile) {
    redirect("/auth/sign-in");
  }

  console.log("Profile: ",{profile})

  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Mein Profil</h1>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr_300px]">
        {/* Links: Profilfoto / Avatar */}
        <aside className={cardClassName}>
          <ProfileAvatar initialAvatar={profile.avatar} />
        </aside>

        {/* Mitte: Benutzerdaten – Anzeige oder Formular */}
        <PersonalDataCard
          personal={{
            firstName: profile.firstName,
            lastName: profile.lastName,
            street: profile.street,
            zip: profile.zip,
            city: profile.city,
            country: profile.country,
          }}
          genres={profile.preferredGenres}
          availableGenres={availableGenres}
        />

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
