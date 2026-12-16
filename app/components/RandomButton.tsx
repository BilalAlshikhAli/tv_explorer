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
            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-transparent px-2.5 py-2 text-sm font-medium text-zinc-400 transition hover:border-white/8 hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 sm:px-3"
        >
            🎲 Random Show
        </button>
    );
}