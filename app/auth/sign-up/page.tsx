"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/app/lib/auth/actions";

export default function SignUpPage() {
    const [state, action, pending] = useActionState(signUp, {});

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
                        Create your account
                    </h1>
                    <p className="mt-2 text-sm text-zinc-400">
                        Save your favorite shows in one place.
                    </p>
                </div>
               
                <label className="flex flex-col gap-2 text-sm font-medium text-zinc-300">
                    Name
                    <input
                        type="text"
                        name="name"
                        placeholder="First/Last name"
                        required
                        className="rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-base font-normal text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-indigo-300/50 focus:ring-2 focus:ring-indigo-400/20"
                    />
                </label>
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
                    {pending ? "Creating account..." : "Create account"}
                </button>
                <p className="text-center text-sm text-zinc-400">
                    Already have an account?{" "}
                    <Link href="/auth/sign-in" className="font-semibold text-indigo-300 transition hover:text-indigo-200 hover:underline">
                        Log in
                    </Link>
                </p>
            </form>
        </section>
    )
}