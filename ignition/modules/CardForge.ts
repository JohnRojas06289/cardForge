import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

/**
 * Deploys CardForgeNFT and CardForgeMarketplace in one atomic module.
 * The marketplace receives the NFT contract address at construction time.
 *
 * Usage:
 *   npx hardhat ignition deploy ignition/modules/CardForge.ts --network sepolia
 */
const CardForgeModule = buildModule("CardForge", (m) => {
  // The deployer account is used as the initial owner for both contracts.
  // Override with: --parameters '{"deployer":"0x..."}'
  const deployer = m.getAccount(0);

  const nft = m.contract("CardForgeNFT", [deployer]);

  const marketplace = m.contract("CardForgeMarketplace", [deployer, nft]);

  return { nft, marketplace };
});

export default CardForgeModule;
