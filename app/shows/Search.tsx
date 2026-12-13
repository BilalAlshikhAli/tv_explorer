"use client";
import {useRouter, useSearchParams} from "next/navigation";

export default function Search() {
    const router = useRouter();
    const query = useSearchParams().get("q") || "";

    return (
        <input
            type="search"
            aria-label="Shows suchen"
            defaultValue={query}
            onChange={(e) => router.replace(`/shows?q=${encodeURIComponent(e.target.value)}&page=1`)}
            placeholder="Shows suchen..."
            className="mb-7 w-full rounded-xl border border-white/8 bg-white/[0.04] px-4 py-3 text-sm text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)] backdrop-blur-md outline-none transition placeholder:text-zinc-500 hover:border-white/12 hover:bg-white/[0.06] focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/20 sm:w-80"
        />
    );
}
