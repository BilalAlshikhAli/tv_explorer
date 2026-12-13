import Link from "next/link";
import { watchlist } from "../watchlist-store";
import { revalidatePath } from "next/cache";


export default function WatchlistPage() {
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
        
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {watchlist.map((show, index) => (
            <li
              key={`${show}-${index}`}
              className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <span className="min-w-0 flex-1 truncate font-medium">{show}</span>

              <form action={removeFromWatchlist.bind(null, show)}>
                <button
                  type="submit"
                  className="shrink-0 rounded-md border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950 dark:focus-visible:ring-offset-zinc-900"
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

async function removeFromWatchlist(name: string) {
  "use server";
  const index = watchlist.indexOf(name);
  if (index > -1) {
    watchlist.splice(index, 1);
  }
  revalidatePath("/shows"); // Seite nach der Änderung neu laden lassen
  revalidatePath("/shows/watchlist");
}
