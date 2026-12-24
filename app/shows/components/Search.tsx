"use client";
import {useRouter, useSearchParams} from "next/navigation";

export default function Search() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";
    const genres = searchParams.getAll("gen");

    return (
        <input
            type="search"
            aria-label="Shows suchen"
            defaultValue={query}
            onChange={(e) => {
                const params = new URLSearchParams();
                if (e.target.value) {
                    params.set("q", e.target.value);
                }
                genres.forEach((genre) => params.append("gen", genre));
                params.set("page", "1");
                router.replace(`/shows?${params.toString()}`);
            }}
            placeholder="Shows suchen..."
            className="w-full rounded-xl border border-white/8 bg-white/[0.04] px-4 py-3 text-sm text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)] backdrop-blur-md outline-none transition placeholder:text-zinc-500 hover:border-white/12 hover:bg-white/[0.06] focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/20 sm:w-80"
        />
    );
}
