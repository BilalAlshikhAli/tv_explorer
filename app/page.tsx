

import Link from "next/link";

export default function Home() {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-12rem)] items-center justify-center overflow-hidden rounded-3xl border border-white/8 bg-white/[0.025] px-6 py-16 text-center shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-sm">
      <div className="absolute left-[10%] top-[18%] size-32 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="absolute bottom-[12%] right-[12%] size-40 rounded-full bg-sky-400/10 blur-3xl" />
      <div className="relative z-10 max-w-2xl">
        <span className="inline-flex rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
          TV Explorer
        </span>
        <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl">
          Discover your next favorite show.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">
          Browse shows, discover details, and manage your personal watchlist.
        </p>
        <Link
          href="/shows"
          className="mt-8 inline-flex rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_35px_rgba(99,102,241,0.35)] transition hover:-translate-y-0.5 hover:bg-indigo-400"
        >
          Browse Shows
        </Link>
      </div>
    </section>
  );
}
