import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/app/lib/auth/server";
import { signOut } from "@/app/lib/auth/actions";
import Image from "next/image";
import { getProfile } from "@/app/profile/profile-store";

const buttonClassName =
  "inline-flex shrink-0 items-center gap-2 rounded-xl border border-indigo-300/30 bg-gradient-to-br from-indigo-500 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(99,102,241,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200/50 hover:from-indigo-400 hover:to-violet-500 hover:shadow-[0_12px_30px_rgba(99,102,241,0.4),inset_0_1px_0_rgba(255,255,255,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 active:translate-y-0";

function LoginLink() {
  return (
    <Link href="/auth/sign-in" className={`${buttonClassName} px-2.5 sm:px-4`}>
      <span className="sm:hidden" aria-hidden="true">→</span>
      <span className="hidden sm:inline">Log in</span>
      <span className="sr-only sm:hidden">Anmelden</span>
    </Link>
  );
}

async function Profile({ userId }: { userId: string }) {
  const profile = await getProfile(userId);
  const avatar = profile?.avatar;

  return (
    <Link
      href="/profile"
      aria-label="Zum Profil"
      className="group relative size-9 overflow-hidden rounded-full border border-indigo-300/20 bg-white/[0.04] shadow-[0_8px_24px_rgba(99,102,241,0.12)] transition duration-300 hover:-translate-y-0.5 hover:scale-105 hover:border-indigo-300/60 hover:bg-indigo-500/10 hover:shadow-[0_10px_28px_rgba(99,102,241,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 active:translate-y-0 active:scale-95"
    >
      {avatar?.kind === "photo" ? (
        <Image
          src={avatar.url}
          alt="Profilbild"
          fill
          sizes="36px"
          className="object-cover transition duration-300 group-hover:scale-110"
        />
      ) : (
        <span className="flex size-full items-center justify-center text-xl">
          {avatar?.kind === "avatar" ? avatar.emoji : "🦊"}
        </span>
      )}
    </Link>
  );
}

async function SessionNavigation() {
  await connection();
  const { data: session } = await auth.getSession();

  if (!session) {
    return <LoginLink />;
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Suspense
        fallback={
          <span className="size-9 animate-pulse rounded-full bg-white/10" />
        }
      >
        <Profile userId={session.user.id} />
      </Suspense>
      <form action={signOut} className="m-0">
        <button type="submit" className={`${buttonClassName} px-2.5 sm:px-4`}>
          <span className="sm:hidden" aria-hidden="true">↪</span>
          <span className="hidden sm:inline">Log out</span>
          <span className="sr-only sm:hidden">Abmelden</span>
        </button>
      </form>
    </div>
  );
}

export default function AuthNavigation() {
  return (
    <Suspense fallback={<LoginLink />}>
      <SessionNavigation />
    </Suspense>
  );
}
