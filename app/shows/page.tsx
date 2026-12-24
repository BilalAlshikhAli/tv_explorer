// app/shows/page.tsx
import Link from "next/link";
import Image from "next/image";
import LikesComponent from "./components/likeComponent";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import Search from "./components/Search";
import { addToWatchlist, getWatchlist } from "./watchlist-store";
import { WatchlistItem } from "./watchlist-store";
import { Suspense } from "react";
import TopRatedSlideshow from "./components/topRatingSlideShow";
import { auth } from "../lib/auth/server";
import { redirect } from "next/navigation";

export type Show = {
    id: number;
    name: string; 
    genres: string[];
    image: { medium: string } | null;                                     
    rating: { average: number | null };
  };

export default function ShowsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[]; gen?: string | string[] }>;
}) {
  return (
    <>  
      <Suspense
        fallback={
          <div className="flex min-h-40 items-center justify-center">
            <div
              className="size-8 animate-spin rounded-full border-2 border-white/10 border-t-indigo-400"
              aria-label="Inhalt wird geladen"
            />
          </div>
        }
      >
          <ShowsList searchParams={searchParams} />
        
      </Suspense>
        
      
    </>
  );
}
async function handelAddToWatchlist(item: WatchlistItem) {
  "use server";

  const { data: session } = await auth.getSession();
  if (!session) {
    redirect("/auth/sign-in");
    
  }

  await addToWatchlist(item, session.user.id);
  revalidatePath("/shows");
  revalidatePath("/shows/watchlist");
  revalidatePath("/", "layout");
}

async function ShowsList({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[]; gen?: string | string[] }>;
}) {

  await connection();
  const { data: session } = await auth.getSession();
  const userId = session?.user.id;

  const { q, page, gen } = await searchParams;
  const query = Array.isArray(q) ? q[0] : q;
  const pageParam = Array.isArray(page) ? page[0] : page;
  const genParams = Array.isArray(gen) ?  gen : gen ? [gen] : [];
  const selectedGenres = genParams.map((genre) => decodeURIComponent(genre));

  const pageSize = 20;

  const requestedPage =
    Number.isInteger(Number(pageParam)) && Number(pageParam) > 0
      ? Number(pageParam)
      : 1;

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
   
  const genres = [...new Set(shows.flatMap((show) => show.genres))].sort();
  const filteredShows =
    selectedGenres.length > 0
      ? shows.filter((show) =>
          show.genres.length > 0 &&
          selectedGenres.every((selectedGenre) =>
            show.genres.includes(selectedGenre)
          )
        )
      : shows;

  const topRatedShows: Show[] = filteredShows.filter(
    (show) => show.rating.average != null).sort((a, b) => (b.rating.average ?? 0) - (a.rating.average ?? 0)).slice(0, 10);

  const watchlist: WatchlistItem[] = userId ? await getWatchlist(userId) : [];

  const watchlistIds = watchlist.map((item) => item.showId)

  const totalPages = Math.ceil(filteredShows.length / pageSize);
  const currentPage = Math.min(requestedPage, Math.max(totalPages, 1));
  const startIndex = (currentPage - 1) * pageSize;
  const visibleShows = filteredShows.slice(startIndex, startIndex + pageSize);
  const paginationParams = new URLSearchParams();
  if (query) paginationParams.set("q", query);
  selectedGenres.forEach((genre) => paginationParams.append("gen", genre));
  const queryParameter = paginationParams.toString()
    ? `&${paginationParams.toString()}`
    : "";

  return (
    <section className="relative">

      <TopRatedSlideshow shows={topRatedShows}/>

      <div className="pointer-events-none absolute -left-20 top-16 size-72 rounded-full bg-indigo-500/10 blur-[90px]" />
      <div className="mb-7 flex flex-col gap-5 border-b border-white/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
              Entdecken
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white">Shows</h1>
          </div>
          <Search />
        </div>
        <span className="rounded-full border border-white/8 bg-white/[0.04] px-3 py-1.5 text-sm text-zinc-400 backdrop-blur-md">
          {visibleShows.length} von {filteredShows.length} Titeln
        </span>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href={`/shows?page=1${query ? `&q=${encodeURIComponent(query)}` : ""}`}
          className={`rounded-full border px-3 py-1 transition ${
            selectedGenres.length === 0
              ? "border-indigo-400/40 bg-indigo-500/20 text-white"
              : "border-white/10 text-zinc-400 hover:border-indigo-400/30 hover:text-white"
          }`}
        >
          Alle
        </Link>
        {genres.map((genre) => {
          const isSelected = selectedGenres.includes(genre);
          const nextGenres = isSelected
            ? selectedGenres.filter((selectedGenre) => selectedGenre !== genre)
            : [...selectedGenres, genre];
          const params = new URLSearchParams();
          params.set("page", "1");
          if (query) params.set("q", query);
          nextGenres.forEach((selectedGenre) => params.append("gen", selectedGenre));

          return (
            <Link
              key={genre}
              href={`/shows?${params.toString()}`}
              aria-pressed={isSelected}
              className={`rounded-full border px-3 py-1 transition ${
                isSelected
                  ? "border-indigo-400/40 bg-indigo-500/20 text-white"
                  : "border-white/10 text-zinc-400 hover:border-indigo-400/30 hover:text-white"
              }`}
            >
              {genre}
            </Link>
          );
        })}
      </div>
      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {visibleShows.map((show) => {
          const isInWatchlist = watchlistIds.includes(show.id);

          return (
            <li key={show.id}>
            <Link
              href={`/shows/${show.id}`}
              className="group block overflow-hidden rounded-xl border border-white/8 bg-white/[0.035] shadow-[0_12px_35px_rgba(0,0,0,0.22)] backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:border-indigo-400/30 hover:bg-white/[0.06] hover:shadow-[0_18px_45px_rgba(49,46,129,0.22)]"
            >
              <div className="relative aspect-[2/3] bg-zinc-900">
                  {show.image ? (
                    <Image
                      src={show.image.medium}
                      alt={show.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 16vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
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
                <p className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-100 transition group-hover:text-indigo-300">
                  {show.name}
                </p>
                <LikesComponent />
              </div>
              {!session ? (
                <Link
                  href="/auth/sign-in"
                  className="block w-full rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-center text-sm font-semibold text-indigo-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/20"
                >
                  Anmelden zum Speichern
                </Link>
              ) : isInWatchlist ? (
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-lg border border-emerald-400/15 bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-300"
                >
                  added
                </button>
              ) : (
                <form
                  action={handelAddToWatchlist.bind(null, {
                    name: show.name,
                    showId: show.id,
                    image: show.image?.medium ?? null,
                  })}
                >
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-lg bg-indigo-500 px-3 py-2 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(99,102,241,0.18)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-400 active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    + Watchlist
                  </button>
                </form>
              )}
            </div>
            </li>
          );
        })}
      </ul>
      {visibleShows.length === 0 && (
        <p className="mt-6 text-center text-sm text-zinc-400">
          Mit dem gewählten Filter sind keine Shows zum Anzeigen vorhanden.
        </p>
      )}


      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-8 flex items-center justify-center gap-3"
        >
          {currentPage > 1 ? (
            <Link
              href={`/shows?page=${currentPage - 1}${queryParameter}`}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-white"
            >
              Zurück
            </Link>
          ) : (
            <span className="cursor-not-allowed rounded-lg border border-white/5 px-4 py-2 text-sm text-zinc-600">
              Zurück
            </span>
          )}

          <span className="text-sm text-zinc-400">
            Seite {currentPage} von {totalPages}
          </span>

          {currentPage < totalPages ? (
            <Link
              href={`/shows?page=${currentPage + 1}${queryParameter}`}
              className="rounded-lg border border-indigo-400/20 bg-indigo-500/15 px-4 py-2 text-sm font-medium text-white transition hover:border-indigo-400/40 hover:bg-indigo-500/25"
            >
              Weiter
            </Link>
          ) : (
            <span className="cursor-not-allowed rounded-lg border border-white/5 px-4 py-2 text-sm text-zinc-600">
              Weiter
            </span>
          )}
        </nav>
      )}
    </section>
  );
}
