"use client";

import { useAccount } from "wagmi";
import { PageHeader } from "@/components/ui/PageHeader";
import { WalletGuard } from "@/components/wallet/WalletGuard";
import { contractAddresses } from "@/lib/contracts";
import { formatAddress } from "@/lib/utils";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { MintOfficialForm } from "@/components/admin/MintOfficialForm";

export default function AdminPage() {
  const account = useAccount();
  const isAdmin =
    Boolean(contractAddresses.admin) &&
    account.address?.toLowerCase() === contractAddresses.admin?.toLowerCase();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin"
        title="Panel de control"
        description="Ruta reservada para la wallet administradora configurada en variables de entorno."
      />

      <WalletGuard
        title="Conecta la wallet administradora para gestionar contratos y mint oficial."
        description="El panel admin exige sesión con Clerk y la misma wallet configurada como NEXT_PUBLIC_ADMIN_ADDRESS."
      >
        {!isAdmin ? (
          <div className="surface-panel rounded-3xl p-8">
            <h2 className="text-2xl text-white">Acceso restringido</h2>
            <p className="mt-3 text-base leading-7 text-text-secondary">
              Wallet admin esperada: {formatAddress(contractAddresses.admin)}.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <AdminDashboard />
            <MintOfficialForm />
          </div>
        )}
      </WalletGuard>
    </div>
  );
}
