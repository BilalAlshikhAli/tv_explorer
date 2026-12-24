import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getWatchlist, removeFromWatchlist } from "../watchlist-store";
import { WatchlistItem } from "../watchlist-store"
import { auth } from "@/app/lib/auth/server";



export default function WatchlistPage() {
  return (
    <Suspense fallback={<WatchlistLoading />}>
      <WatchlistContent />
    </Suspense>
  );
}

async function WatchlistContent() {

  await connection();
  const { data: session } = await auth.getSession();
  if (!session) {
    redirect("/auth/sign-in");
  }

  const userId = session.user.id
  const watchlist: WatchlistItem[] = await getWatchlist(userId);
  
  return (
    <section>
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Meine Watchlist</h1>
        <span className="text-sm text-zinc-500">
          {watchlist.length} {watchlist.length === 1 ? "Titel" : "Titel"}
        </span>
      </div>

      {watchlist.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-10 text-center dark:border-zinc-700">
          <p className="font-medium">Deine Watchlist ist noch leer.</p>
          <p className="mt-1 text-sm text-zinc-500">
            Füge Shows über die Shows-Seite hinzu.
          </p>
          <Link
            href="/shows"
            className="mt-4 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Shows entdecken
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {watchlist.map((show) => (
            <li
              key={show.showId}
              className="group flex items-center justify-between gap-4 rounded-xl border border-white/8 bg-white/[0.035] p-4 shadow-[0_12px_35px_rgba(0,0,0,0.22)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-white/[0.06] hover:shadow-[0_18px_45px_rgba(49,46,129,0.22)]"
            >
              <Link
                href={`/shows/${show.showId}`}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <span className="relative flex size-11 shrink-0 overflow-hidden items-center justify-center rounded-lg border border-indigo-300/15 bg-indigo-500/10 text-base shadow-inner">
                  {show.image ? (
                    <Image
                      src={show.image}
                      alt={show.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  ) : (
                    "📺"
                  )}
                </span>
                <span className="truncate font-medium text-zinc-100 transition group-hover:text-indigo-300">
                  {show.name}
                </span>
              </Link>

              <form action={handleRemoveFromWatchlist.bind(null, show)}>
                <button
                  type="submit"
                  className="shrink-0 cursor-pointer rounded-lg border border-rose-400/15 bg-rose-500/10 px-3 py-1.5 text-sm font-medium text-rose-300 transition hover:border-rose-400/30 hover:bg-rose-500/20 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  aria-label={`${show.name} aus der Watchlist entfernen`}
                >
                  Entfernen
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function WatchlistLoading() {
  return (
    <section>
      <div className="mb-6 flex items-baseline justify-between">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-white/10" />
        <div className="h-6 w-24 animate-pulse rounded-full bg-white/10" />
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <li
            key={item}
            className="flex items-center gap-4 rounded-xl border border-white/8 bg-white/[0.035] p-4"
          >
            <div className="size-11 shrink-0 animate-pulse rounded-lg bg-white/10" />
            <div className="h-5 flex-1 animate-pulse rounded-md bg-white/10" />
          </li>
        ))}
      </ul>
    </section>
  );
}

async function handleRemoveFromWatchlist(item: WatchlistItem) {
  "use server";

  const { data: session } = await auth.getSession();
  if (!session) {
    redirect("/auth/sign-in");
  }

  await removeFromWatchlist(item, session.user.id);
  revalidatePath("/", "layout");
  revalidatePath("/shows"); // Seite nach der Änderung neu laden lassen
  revalidatePath("/shows/watchlist");
}
