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
            aria-label="Zufällige Show öffnen"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-transparent text-sm font-medium text-zinc-400 transition hover:border-white/8 hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 sm:w-auto sm:px-3"
        >
            <span aria-hidden="true">🎲</span>
            <span className="hidden sm:inline"> Random Show</span>
        </button>
    );
}