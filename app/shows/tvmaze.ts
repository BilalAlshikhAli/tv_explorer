import { cacheLife } from "next/cache";

export type Show = {
  id: number;
  name: string;
  genres: string[];
  image: { medium: string } | null;
  rating: { average: number | null };
};

/**
 * Die ersten ~250 Shows von TVMaze.
 * Gecacht: TVMaze wird höchstens etwa einmal pro Stunde abgefragt,
 * egal wie viele Seiten oder Server Actions die Funktion aufrufen.
 */
export async function getShows(): Promise<Show[]> {
  "use cache";
  cacheLife("hours");

  const res = await fetch("https://api.tvmaze.com/shows?page=0");
  // Fehler werfen statt [] zurückgeben: Ein Fehler wird nicht gecacht,
  // ein leeres Array dagegen bliebe bis zu einer Stunde im Cache stehen.
  if (!res.ok) throw new Error("Shows konnten nicht geladen werden.");

  const data: Show[] = await res.json();

  // Nur die Felder behalten, die die App braucht → kleinerer Cache-Eintrag
  return data.map(({ id, name, genres, image, rating }) => ({
    id,
    name,
    genres,
    image: image ? { medium: image.medium } : null,
    rating: { average: rating?.average ?? null },
  }));
}

/** Alle Genres, die in den Shows vorkommen, sortiert und ohne Duplikate. */
export async function getAllGenres(): Promise<string[]> {
  "use cache";
  cacheLife("hours");

  const shows = await getShows();
  return [...new Set(shows.flatMap((show) => show.genres))].sort();
}

/**
 * Für Stellen, die auch ohne TVMaze funktionieren sollen (z. B. das Profil):
 * Im Fehlerfall eine leere Liste statt eines Absturzes.
 * Bewusst NICHT gecacht, sonst würde die leere Liste mitgecacht.
 */
export async function getAllGenresSafe(): Promise<string[]> {
  try {
    return await getAllGenres();
  } catch (error) {
    console.error("Genres konnten nicht geladen werden:", error);
    return [];
  }
}
