// app/shows/page.tsx
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import LikesComponent from "./likeComponent";
import { revalidatePath } from "next/cache";
import { watchlist } from "./watchlist-store";
import Search from "./Search";

type Show = {
    id: number;
    name: string; 
    image: { medium: string } | null 
  };

export default function ShowsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    <>
      <Suspense fallback={<input placeholder="Search..." disabled />}>
        <Search />
      </Suspense>
      <Suspense fallback={<p className="text-sm text-zinc-500">Shows werden geladen...</p>}>
        <ShowsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
async function addToWatchlist(name: string) {
  "use server";
  watchlist.push(name);
  revalidatePath("/shows"); // Seite nach der Ã„nderung neu laden lassen
  revalidatePath("/shows/watchlist");
}

async function ShowsList({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const query = Array.isArray(q) ? q[0] : q;

  let shows: Show[];
  if (query) {
    const res = await fetch(
      `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
    );
    if (!res.ok) throw new Error("Shows konnten nicht geladen werden.");
    const data: { show: Show }[] = await res.json();
    shows = data.map((item) => item.show);
  } else {
    const res = await fetch("https://api.tvmaze.com/shows?page=0");
    if (!res.ok) throw new Error("Shows konnten nicht geladen werden.");
    shows = await res.json();
  }
  return (
    <section>
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Shows</h1>
        <span className="text-sm text-zinc-500">{shows.length} Titel</span>
      </div>

      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {shows.map((show) => (
          <li key={show.id}>
            <Link
              href={`/shows/${show.id}`}
              className="group block overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="relative aspect-[2/3] bg-zinc-100 dark:bg-zinc-800">
                  {show.image ? (
                    <Image
                      src={show.image.medium}
                      alt={show.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 16vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl text-zinc-400">
                      ðŸ“º
                    </div>
                  )}
              </div>
            </Link>
            <div className="space-y-3 px-3 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 flex-1 truncate text-sm font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {show.name}
                </p>
                <LikesComponent />
              </div>
              <form action={addToWatchlist.bind(null, show.name)}>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                >
                  ï¼‹ Watchlist
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
