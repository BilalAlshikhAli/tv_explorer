import { neon } from "@neondatabase/serverless"

export type WatchlistItem = {
    name: string;
    showId: number;
    image: string | null;
};


const sql = neon(process.env.DATABASE_URL!)

export async function getWatchlist():Promise<WatchlistItem[]> {
    const rows = await sql`SELECT * FROM watchlist`;
    return rows.map(row => ({
        name: row.name as string, 
        showId: row.show_id as number,
        image: row.image,
        
    }));
}

export async function removeFromWatchlist(item: WatchlistItem) {
    await sql`DELETE FROM watchlist WHERE show_id = ${item.showId}`;
}

export async function addToWatchlist(item: WatchlistItem) {
    await sql`
        INSERT INTO watchlist (name, show_id, image)
        VALUES (${item.name}, ${item.showId}, ${item.image})
        ON CONFLICT (show_id) DO NOTHING;
    `;
}