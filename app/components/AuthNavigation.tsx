import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/app/lib/auth/server";
import { signOut } from "@/app/lib/auth/actions";

const buttonClassName =
  "inline-flex shrink-0 items-center gap-2 rounded-xl border border-indigo-300/30 bg-gradient-to-br from-indigo-500 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(99,102,241,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200/50 hover:from-indigo-400 hover:to-violet-500 hover:shadow-[0_12px_30px_rgba(99,102,241,0.4),inset_0_1px_0_rgba(255,255,255,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 active:translate-y-0";

function LoginLink() {
  return (
    <Link href="/auth/sign-in" className={buttonClassName}>
      Log in
    </Link>
  );
}

async function SessionNavigation() {
  await connection();
  const { data: session } = await auth.getSession();

  if (!session) {
    return <LoginLink />;
  }

  const userName = session.user.name?.trim() || session.user.email;

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="hidden max-w-40 truncate text-sm text-zinc-300 md:block">
        Hallo, <span className="font-semibold text-white">{userName}</span>
      </span>
      <form action={signOut} className="m-0">
        <button type="submit" className={buttonClassName}>
          Log out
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
