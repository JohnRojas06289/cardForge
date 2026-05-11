"use client";

import { CardGrid } from "@/components/cards/CardGrid";
import { PageHeader } from "@/components/ui/PageHeader";
import { WalletGuard } from "@/components/wallet/WalletGuard";
import { useMyInventory } from "@/hooks/useMyInventory";

export function ProfileShell() {
  const { cards, isLoading, error } = useMyInventory();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Profile"
        title="Mi Colección (On-Chain)"
        description="Aquí puedes ver las cartas que has forgado o comprado en el marketplace, leídas directamente desde tu wallet en la blockchain."
      />

      <WalletGuard
        requireWallet={true}
        title="Conecta tu wallet para ver tu colección."
        description="Necesitamos conectarnos a tu wallet MetaMask para leer tu balance de NFTs."
      >
        {error ? (
          <div className="surface-panel rounded-3xl p-8 text-error">{error}</div>
        ) : isLoading ? (
          <div className="surface-panel rounded-3xl p-8 text-text-secondary">
            Leyendo contratos on-chain...
          </div>
        ) : (
          <CardGrid
            cards={cards}
            emptyMessage="Aún no tienes cartas NFT en esta wallet. ¡Ve a la forja para crear la tuya!"
          />
        )}
      </WalletGuard>
    </div>
  );
}
