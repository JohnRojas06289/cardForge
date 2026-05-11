"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

export function WalletConnect() {
  return (
    <div className="[&_.iekbcc0]:!rounded-full [&_.iekbcc0]:!border [&_.iekbcc0]:!border-amber-300/30 [&_.iekbcc0]:!bg-amber-300/10 [&_.iekbcc0]:!text-sm [&_.iekbcc0]:!font-semibold [&_.iekbcc0]:!text-amber-100 [&_.ju367v8o]:!bg-transparent">
      <ConnectButton
        accountStatus={{ largeScreen: "address", smallScreen: "avatar" }}
        chainStatus={{ largeScreen: "full", smallScreen: "icon" }}
        label="Conectar wallet"
        showBalance={false}
      />
    </div>
  );
}
