"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/hooks/useAdmin";
import { formatEther } from "viem";

export function AdminDashboard() {
  const {
    getNftBalance,
    getMarketplaceBalance,
    withdrawNftFees,
    withdrawMarketplaceFees,
    pauseNft,
    unpauseNft,
    pauseMarketplace,
    unpauseMarketplace,
    isLoading
  } = useAdmin();

  const [nftFees, setNftFees] = useState<bigint>(BigInt(0));
  const [marketFees, setMarketFees] = useState<bigint>(BigInt(0));
  const [msg, setMsg] = useState("");

  const refreshFees = async () => {
    try {
      const nft = await getNftBalance();
      const mkt = await getMarketplaceBalance();
      setNftFees(nft);
      setMarketFees(mkt);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    refreshFees();
    const interval = setInterval(refreshFees, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = async (actionFn: () => Promise<any>, successMsg: string) => {
    setMsg("");
    try {
      await actionFn();
      setMsg(successMsg);
      refreshFees();
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="surface-panel rounded-3xl p-6">
        <h2 className="text-2xl text-white">Contract Fees</h2>
        <p className="mt-3 text-sm leading-7 text-text-secondary">Consulta y retiro de fees acumulados.</p>
        
        <div className="mt-6 space-y-4">
          <div className="flex justify-between items-center bg-black/20 p-4 rounded-2xl border border-border">
            <div>
              <p className="text-sm text-text-secondary">NFT Minting Fees</p>
              <p className="text-lg font-mono text-accent-gold-light">{formatEther(nftFees)} ETH</p>
            </div>
            <button 
              onClick={() => handleAction(withdrawNftFees, "NFT Fees retirados!")}
              disabled={isLoading || nftFees === BigInt(0)}
              className="rounded-full bg-accent-gold px-4 py-2 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light disabled:opacity-50"
            >
              Withdraw
            </button>
          </div>

          <div className="flex justify-between items-center bg-black/20 p-4 rounded-2xl border border-border">
            <div>
              <p className="text-sm text-text-secondary">Marketplace Fees</p>
              <p className="text-lg font-mono text-accent-gold-light">{formatEther(marketFees)} ETH</p>
            </div>
            <button 
              onClick={() => handleAction(withdrawMarketplaceFees, "Marketplace Fees retirados!")}
              disabled={isLoading || marketFees === BigInt(0)}
              className="rounded-full bg-accent-gold px-4 py-2 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light disabled:opacity-50"
            >
              Withdraw
            </button>
          </div>
        </div>
      </div>

      <div className="surface-panel rounded-3xl p-6">
        <h2 className="text-2xl text-white">Pause Controls</h2>
        <p className="mt-3 text-sm leading-7 text-text-secondary">Pausar o reanudar contratos en emergencias.</p>
        
        <div className="mt-6 space-y-4">
          <div className="flex justify-between items-center bg-black/20 p-4 rounded-2xl border border-border">
            <p className="text-sm text-text-secondary">CardForgeNFT</p>
            <div className="flex gap-2">
              <button 
                onClick={() => handleAction(pauseNft, "NFT Contract pausado!")}
                disabled={isLoading}
                className="rounded-full border border-error text-error px-4 py-2 text-sm font-semibold transition hover:bg-error/10 disabled:opacity-50"
              >
                Pausar
              </button>
              <button 
                onClick={() => handleAction(unpauseNft, "NFT Contract reanudado!")}
                disabled={isLoading}
                className="rounded-full border border-success text-success px-4 py-2 text-sm font-semibold transition hover:bg-success/10 disabled:opacity-50"
              >
                Reanudar
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center bg-black/20 p-4 rounded-2xl border border-border">
            <p className="text-sm text-text-secondary">Marketplace</p>
            <div className="flex gap-2">
              <button 
                onClick={() => handleAction(pauseMarketplace, "Marketplace pausado!")}
                disabled={isLoading}
                className="rounded-full border border-error text-error px-4 py-2 text-sm font-semibold transition hover:bg-error/10 disabled:opacity-50"
              >
                Pausar
              </button>
              <button 
                onClick={() => handleAction(unpauseMarketplace, "Marketplace reanudado!")}
                disabled={isLoading}
                className="rounded-full border border-success text-success px-4 py-2 text-sm font-semibold transition hover:bg-success/10 disabled:opacity-50"
              >
                Reanudar
              </button>
            </div>
          </div>
        </div>
      </div>

      {msg && (
        <div className="md:col-span-2 text-center p-4 bg-black/20 border border-border rounded-2xl">
          <p className="text-sm text-white">{msg}</p>
        </div>
      )}
    </div>
  );
}
