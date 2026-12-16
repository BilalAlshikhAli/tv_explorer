import Link from "next/link";

export default function ShowNotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Show not found</h1>
      <p className="text-sm text-zinc-500">
        Die angeforderte Show wurde nicht gefunden.
      </p>
      <Link
        href="/shows"
        className="inline-block text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
      >
        Zurück zu den Shows
      </Link>
    </div>
  );
}
