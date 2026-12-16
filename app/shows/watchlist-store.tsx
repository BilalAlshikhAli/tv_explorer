import { neon } from "@neondatabase/serverless"

export type WatchlistItem = {
    name: string;
    showId: number;
    image: string | null;
};


const sql = neon(process.env.DATABASE_URL!)

export async function getWatchlist(user_id: string):Promise<WatchlistItem[]> {
    const rows = await sql`SELECT * FROM watchlist where user_id = ${user_id}`;
    return rows.map(row => ({
        name: row.name as string, 
        showId: row.show_id as number,
        image: row.image,
        
    }));
}

export async function removeFromWatchlist(item: WatchlistItem, user_id: string) {
    await sql`DELETE FROM watchlist WHERE show_id = ${item.showId} AND user_id = ${user_id}`;
}

export async function addToWatchlist(item: WatchlistItem, user_id: string) {
    await sql`
        INSERT INTO watchlist (name, show_id, image, user_id)
        VALUES (${item.name}, ${item.showId}, ${item.image}, ${user_id})
        ON CONFLICT (show_id) DO NOTHING;
    `;
}