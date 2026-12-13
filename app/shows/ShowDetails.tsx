import Image from "next/image";
import Link from "next/link";

export type Show = {
  id: number;
  name: string;
  genres: string[];
  premiered: string | null;
  rating: { average: number | null };
  image: { medium: string } | null;
  officialSite: string;
  summary: string | null;
  previousEpisode: { 
    href: string
    name: string
   } 
};

export function normalizeShowId(id: string): string | null {
  const match = id.match(/\d+$/);
  return match?.[0] ?? null;
}

export async function getShow(id: string): Promise<Show | null> {
  const showId = normalizeShowId(id);
  if (!showId) return null;

  const res = await fetch(`https://api.tvmaze.com/shows/${showId}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Show konnte nicht geladen werden.");

  const show: Show = await res.json();
  return show;
}

export function ShowDetails({ show }: { show: Show }) {
  return (
    <article className="relative isolate min-h-[420px] overflow-hidden rounded-2xl bg-zinc-950 ring-1 ring-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
      {show.image && (
        <>
          <div className="absolute inset-0 -z-20">
            <Image
              src={show.image.medium}
              alt=""
              fill
              sizes="(max-width: 56rem) 90vw, 56rem"
              loading="eager"
              className="scale-[1.28] object-cover object-center blur-[48px] saturate-125"
            />
          </div>
          <div className="absolute inset-0 -z-10 bg-zinc-950/45" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-zinc-950/85 via-zinc-950/15 to-zinc-950/85" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-zinc-950/10 via-zinc-950/35 to-zinc-950/90" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(9,9,11,0.72)_100%)]" />
        </>
      )}

      <div className="relative z-10 p-6 text-white sm:p-8">
        <Link
          href="/shows"
          className="mb-6 inline-block text-sm text-zinc-200 transition hover:text-white"
        >
          ← Zurück zur Übersicht
        </Link>

        <div className="flex flex-col gap-8 sm:flex-row">
          <div className="w-full max-w-[210px] shrink-0 overflow-hidden rounded-lg bg-zinc-900/40 shadow-2xl ring-1 ring-white/10">
            {show.image ? (
              <Image
                src={show.image.medium}
                alt={show.name}
                width={210}
                height={315}
                loading="eager"
                className="w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center text-5xl text-zinc-300">
                📺
              </div>
            )}
          </div>

          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight drop-shadow-md">
              {show.name} <span className="text-lg font-normal text-zinc-300">#{show.id}</span>
            </h1>

            <div className="mt-4 flex flex-wrap gap-2">
              {show.genres.length > 0 ? (
                show.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-white/10 bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-md"
                  >
                    {genre}
                  </span>
                ))
              ) : (
                <span className="text-sm text-zinc-300">Keine Genres</span>
              )}
            </div>

            <dl className="mt-6 grid max-w-sm grid-cols-2 gap-4">
              <div className="rounded-lg border border-white/10 bg-black/20 p-4 backdrop-blur-md">
                <dt className="text-xs uppercase tracking-wide text-zinc-300">Premiere</dt>
                <dd className="mt-1 font-semibold">{show.premiered ?? "—"}</dd>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/20 p-4 backdrop-blur-md">
                <dt className="text-xs uppercase tracking-wide text-zinc-300">Rating</dt>
                <dd className="mt-1 font-semibold">
                  {show.rating.average != null ? `⭐ ${show.rating.average} / 10` : "—"}
                </dd>
              </div>
            </dl>

            {show.officialSite && (
              <a
                href={show.officialSite}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-500"
              >
                Offizielle Website
              </a>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-white/10 bg-black/25 p-6 backdrop-blur-md">
          <h2 className="mb-4 text-xl font-bold">Description</h2>
          {show.summary ? (
            <div
              className="prose prose-invert max-w-none text-zinc-200"
              dangerouslySetInnerHTML={{ __html: show.summary }}
            />
          ) : (
            <p className="text-sm text-zinc-300">Keine Beschreibung verfügbar.</p>
          )}
        </div>
      </div>
    </article>
  );
}
