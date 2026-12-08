import Link from "next/link";

export default function ShowsLayout({ children }: { children: React.ReactNode }) {
  return (
    <section>
      <nav>
        <Link href="/shows">All</Link> · <Link href="/shows/watchlist">Watchlist</Link>
      </nav>
      {children}
    </section>
  );
}