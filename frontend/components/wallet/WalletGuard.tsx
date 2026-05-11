"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import type { ReactNode } from "react";
import { useAccount } from "wagmi";
import { WalletConnect } from "@/components/wallet/WalletConnect";

interface WalletGuardProps {
  children: ReactNode;
  requireWallet?: boolean;
  title: string;
  description: string;
}

export function WalletGuard({
  children,
  requireWallet = true,
  title,
  description,
}: WalletGuardProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const account = useAccount();

  if (!isLoaded) {
    return (
      <div className="surface-panel rounded-3xl p-8 text-text-secondary">
        Cargando acceso seguro...
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="surface-panel rounded-3xl p-8">
        <h2 className="text-2xl text-white">Inicia sesión para continuar</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-text-secondary">
          {description}
        </p>
        <Link
          href="/sign-in"
          className="mt-6 inline-flex rounded-full bg-accent-gold px-5 py-3 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light"
        >
          Ir a sign in
        </Link>
      </div>
    );
  }

  if (requireWallet && !account.isConnected) {
    return (
      <div className="surface-panel rounded-3xl p-8">
        <h2 className="text-2xl text-white">Conecta tu wallet</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-text-secondary">{title}</p>
        <div className="mt-6">
          <WalletConnect />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
