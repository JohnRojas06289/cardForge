import type { Address } from "viem";
import marketplaceArtifact from "./CardForgeMarketplace.json";
import nftArtifact from "./CardForgeNFT.json";

const isAddress = (value: string | undefined): value is Address =>
  Boolean(value && /^0x[a-fA-F0-9]{40}$/.test(value));

const nftAddress = process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const marketplaceAddress = process.env.NEXT_PUBLIC_MARKETPLACE_CONTRACT_ADDRESS || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const adminAddress = process.env.NEXT_PUBLIC_ADMIN_ADDRESS || "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266";

export const cardForgeNftAbi = nftArtifact.abi;
export const cardForgeMarketplaceAbi = marketplaceArtifact.abi;

export const contractAddresses = {
  nft: isAddress(nftAddress) ? nftAddress : undefined,
  marketplace: isAddress(marketplaceAddress) ? marketplaceAddress : undefined,
  admin: isAddress(adminAddress) ? adminAddress : undefined,
};

export const nftContract = contractAddresses.nft
  ? ({
      address: contractAddresses.nft,
      abi: cardForgeNftAbi,
    } as const)
  : null;

export const marketplaceContract = contractAddresses.marketplace
  ? ({
      address: contractAddresses.marketplace,
      abi: cardForgeMarketplaceAbi,
    } as const)
  : null;
