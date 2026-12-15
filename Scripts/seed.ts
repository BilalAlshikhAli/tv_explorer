import "dotenv/config"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

async function seed() {
  if (process.env.VERCEL_ENV === "production") return;

  const response = await fetch(
    "https://api.tvmaze.com/search/shows?q=Breaking%20Bad"
  );

  if (!response.ok) {
    throw new Error("Breaking Bad konnte nicht von TVMaze geladen werden.");
  }

  const results = await response.json() as Array<{
    show: {
      id: number;
      name: string;
      image: { medium: string } | null;
    };
  }>;
  const show = results[0]?.show;

  if (!show) {
    throw new Error("Keine TVMaze-Daten für Breaking Bad gefunden.");
  }

  await sql`
    INSERT INTO watchlist (name, show_id, image)
    VALUES (${show.name}, ${show.id}, ${show.image?.medium ?? null})
    ON CONFLICT (show_id) DO NOTHING
  `;
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});