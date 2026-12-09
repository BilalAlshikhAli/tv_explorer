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
            onChange={(e) => router.replace(`/shows?q=${encodeURIComponent(e.target.value)}`)}
            placeholder="Shows suchen..."
            className="mb-6 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 hover:border-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:w-80 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:focus:border-indigo-400"
        />
    );
}
