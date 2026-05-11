import { MintForm } from "@/components/mint/MintForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { WalletGuard } from "@/components/wallet/WalletGuard";

export default function MintPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Create listing"
        title="Forge your Card"
        description="Sube la foto y detalles de tu carta para crear un NFT verdadero y listarlo en el marketplace."
      />

      <WalletGuard
        requireWallet={true}
        title="Conecta tu wallet para mintear tu NFT."
        description="Para interactuar con la blockchain y firmar el minteo, es necesario conectar tu wallet MetaMask."
      >
        <MintForm />
      </WalletGuard>
    </div>
  );
}
