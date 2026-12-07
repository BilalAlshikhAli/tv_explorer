// app/shows/[id]/page.tsx
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";

type Show = {
  id: number;
  name: string;
  genres: string[];
  premiered: string | null;
  rating: { average: number | null };
  image: { medium: string } | null;
};

export default async function ShowDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Show wird geladen …</p>}>
      <ShowDetails params={params} />
    </Suspense>
  );
}

async function ShowDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // im App Router ist params ein Promise -> await
  const res = await fetch(`https://api.tvmaze.com/shows/${id}`);

  if (!res.ok) {
    throw new Error("Show konnte nicht geladen werden.");
  }

  const show: Show = await res.json();

  return (
    <article>
      <Link
        href="/shows"
        className="mb-6 inline-block text-sm text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400"
      >
        ← Zurück zur Übersicht
      </Link>

      <div className="flex flex-col gap-8 sm:flex-row">
        <div className="w-full max-w-[210px] shrink-0 overflow-hidden rounded-lg bg-zinc-100 shadow-md dark:bg-zinc-800">
          {show.image ? 
          (<Image src={show.image.medium} alt={show.name} width={210} height={315} className="w-full object-cover" />) : 
          (
            <div className="flex aspect-[2/3] items-center justify-center text-5xl text-zinc-400">
              📺
            </div>
          )}
        </div>

        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">
            {show.name} <span className="text-lg font-normal text-zinc-400">#{show.id}</span>
          </h1>

          <div className="mt-4 flex flex-wrap gap-2">
            {show.genres.length > 0 ? (
              show.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                >
                  {genre}
                </span>
              ))
            ) : (
              <span className="text-sm text-zinc-500">Keine Genres</span>
            )}
          </div>

          <dl className="mt-6 grid max-w-sm grid-cols-2 gap-4">
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">Premiere</dt>
              <dd className="mt-1 font-semibold">{show.premiered ?? "—"}</dd>
            </div>
            <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">Rating</dt>
              <dd className="mt-1 font-semibold">
                {show.rating.average != null ? `⭐ ${show.rating.average} / 10` : "—"}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  );
}
