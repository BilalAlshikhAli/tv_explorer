"use client";
import {useRouter} from "next/navigation";


export default function RandomButton() {
    const router = useRouter();

    const go = () => {
        const id = Math.floor(Math.random() * 240) + 1;
        router.push(`/shows/${id}`);
    };

    return (
        <button
            
            onClick={go}
            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
            🎲 Random Show
        </button>
    );
}