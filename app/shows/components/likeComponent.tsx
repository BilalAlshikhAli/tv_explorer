"use client";
import { useState } from "react";

export default function LikesComponent() {
    const [likes, setLikes] = useState(0);
    return (
        <div className="shrink-0">
            <button
                type="button"
                onClick={() => setLikes(likes + 1)}
                className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
                👍 {likes}
            </button>
        </div>
    );
}