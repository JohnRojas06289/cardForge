"use client";

import { useAuth, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletConnect } from "@/components/wallet/WalletConnect";
import { cn } from "@/lib/utils";

const links = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/mint", label: "Publicar" },
  { href: "/profile", label: "Mi colección" },
];

export function Navbar() {
  const pathname = usePathname();
  const { isLoaded, isSignedIn } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-bg-primary/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="font-display text-2xl tracking-[0.2em] text-fantasy">
            CardForge
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent-gold/15 text-accent-gold-light"
                      : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-violet-200 sm:inline-flex">
            Sepolia
          </span>
          <WalletConnect />
          {!isLoaded ? (
            <div className="h-10 w-10 animate-pulse rounded-full bg-white/10" />
          ) : isSignedIn ? (
            <UserButton />
          ) : (
            <Link
              href="/sign-in"
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-text-primary transition hover:border-accent-gold/40 hover:text-accent-gold-light"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
