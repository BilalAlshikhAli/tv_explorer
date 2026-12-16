"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
    return (
        <div className="flex flex-col items-center justify-center gap-4">
            <p className="text-sm text-zinc-500">Fehler beim Laden der Show: {error.message}</p>
            <button
                onClick={reset}
                className="rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
                Erneut versuchen
            </button>
        </div>
    );
}
