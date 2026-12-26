"use client";

import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";

type NavLinkProps = {
  href: string;
  children: ReactNode;
  badge?: ReactNode;
};

export default function NavLink({ href, children, badge }: NavLinkProps) {
  return (
    <Suspense fallback={<Link href={href}>{children}</Link>}>
      <ActiveNavLink href={href} badge={badge}>{children}</ActiveNavLink>
    </Suspense>
  );
}

function ActiveNavLink({ href, children, badge }: NavLinkProps) {
  const pathname = usePathname();
  const isActive =
    pathname === href ||
    (href === "/shows" && pathname.startsWith("/shows/") && pathname !== "/shows/watchlist");
  const className =
    "relative inline-flex min-w-0 items-center rounded-lg px-1.5 py-2 text-xs font-medium whitespace-nowrap transition sm:px-3 sm:text-sm " +
    (isActive
      ? "border border-indigo-300/20 bg-gradient-to-b from-indigo-400/25 to-indigo-500/15 text-white shadow-[0_8px_24px_rgba(99,102,241,0.22),inset_0_1px_0_rgba(255,255,255,0.12)]"
      : "border border-transparent text-zinc-400 hover:border-white/8 hover:bg-white/[0.05] hover:text-white");

  if (href === "/shows/watchlist") {
    return (
      <a href={href} className={className}>
        {children}
        {badge}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
      {badge}
    </Link>
  );
}
