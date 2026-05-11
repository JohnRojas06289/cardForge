import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { hardhat } from "wagmi/chains";

export const wagmiConfig = getDefaultConfig({
  appName: "CardForge",
  appDescription: "NFT trading card marketplace on Ethereum Localhost",
  appUrl: "http://localhost:3000",
  projectId:
    process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ??
    "1234567890abcdef1234567890abcdef", // Formato hexadecimal de 32 caracteres para evitar warnings de WalletConnect
  chains: [hardhat],
  ssr: true,
  transports: {
    [hardhat.id]: http("http://127.0.0.1:8545"),
  },
});
