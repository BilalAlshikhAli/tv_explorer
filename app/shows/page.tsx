// app/shows/page.tsx
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";

type Show = {
    id: number;
    name: string; 
    image: { medium: string } | null 
  };

export default function ShowsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Shows werden geladen …</p>}>
      <ShowsList />
    </Suspense>
  );
}

async function ShowsList() {
  const res = await fetch("https://api.tvmaze.com/shows?page=0");

  if (!res.ok) {
    throw new Error("Shows konnten nicht geladen werden.");
  }

  const shows: Show[] = await res.json(); // dieser Endpoint liefert ein Array direkt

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
                      📺
                    </div>
                  )}
                </div>
              <p className="truncate px-3 py-2 text-sm font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                {show.name}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
