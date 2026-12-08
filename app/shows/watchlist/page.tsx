import Link from "next/link";
import { watchlist } from "../watchlist-store";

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
              className="rounded-lg border border-zinc-200 bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <span className="font-medium">{show}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}