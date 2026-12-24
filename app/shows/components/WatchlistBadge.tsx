import { connection } from "next/server"
import { auth } from "@/app/lib/auth/server"
import { getWatchlistCount } from "@/app/shows/watchlist-store";



export default async function Watchlistbadge() {
    await connection()
    const {data: session} = await auth.getSession();
    if (!session) return null; 

    const count = await getWatchlistCount(session.user.id); 

    if (count === 0) return null; 

    return (
    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-zinc-950">
      {count > 99 ? "99+" : count}
    </span>
  );

}