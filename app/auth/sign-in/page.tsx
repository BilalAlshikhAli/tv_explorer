"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signInAsGuest } from "@/app/lib/auth/actions";

export default function SignInPage() {
    const [state, action, pending] = useActionState(signIn, {});
    const [guestState, guestAction, guestPending] = useActionState(signInAsGuest, {});

    return (
        <section className="mx-auto flex w-full max-w-md flex-col justify-center py-8 sm:py-12">
            <form
                action={action}
                className="flex w-full flex-col gap-5 rounded-3xl border border-white/10 bg-zinc-950/70 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-2xl sm:p-8"
            >
                <div className="text-center">
                    <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl border border-indigo-300/20 bg-gradient-to-br from-indigo-500/20 to-sky-400/10 text-2xl shadow-[0_8px_24px_rgba(99,102,241,0.15)]">
                        📺
                    </span>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
                        TV Explorer
                    </p>
                    <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        Welcome back
                    </h1>
                    <p className="mt-2 text-sm text-zinc-400">
                        Sign in to continue to your watchlist.
                    </p>
                </div>
                
                <label className="flex flex-col gap-2 text-sm font-medium text-zinc-300">
                    E-Mail
                    <input
                        type="email"
                        name="email"
                        placeholder="tv-ex@movie.com"
                        required
                        className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-base font-normal text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-indigo-300/50 focus:ring-2 focus:ring-indigo-400/20"
                    />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-zinc-300">
                    Password
                    <input
                        type="password"
                        name="password"
                        placeholder="••••••••"
                        required
                        className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-base font-normal text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-indigo-300/50 focus:ring-2 focus:ring-indigo-400/20"
                    />
                </label>
                {state.error && (
                    <p
                        role="alert"
                        className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-200"
                    >
                        {state.error}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={pending}
                    className="mt-1 w-full cursor-pointer rounded-xl border border-indigo-300/25 bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-3 font-semibold text-white shadow-[0_10px_28px_rgba(99,102,241,0.25)] transition hover:-translate-y-0.5 hover:from-indigo-400 hover:to-violet-500 hover:shadow-[0_14px_32px_rgba(99,102,241,0.35)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                >
                    {pending ? "Signing in..." : "Sign in"}
                </button>
                <p className="text-center text-sm text-zinc-400">
                    No account yet?{" "}
                    <Link href="/auth/sign-up" className="font-semibold text-indigo-300 transition hover:text-indigo-200 hover:underline">
                        Sign up
                    </Link>
                </p>
            </form>
            <div className="mt-5 flex flex-col gap-4 rounded-3xl border border-white/10 bg-zinc-950/70 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:p-8">
                <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-zinc-500" aria-hidden="true">
                    <span className="h-px flex-1 bg-white/10" />
                    or explore as a guest
                    <span className="h-px flex-1 bg-white/10" />
                </div>
                <form action={guestAction} className="flex flex-col gap-3">
                    {guestState.error && (
                        <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                            {guestState.error}
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={guestPending}
                        className="w-full cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 font-semibold text-zinc-100 transition hover:border-indigo-300/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 disabled:cursor-wait disabled:opacity-60"
                    >
                        {guestPending ? "Opening guest access..." : "Explore as guest"}
                    </button>
                </form>
            </div>
        </section>
    )
}
