import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

const MINT_FEE = 0n;

function baseAttributes() {
  return {
    name: "Flame Warden",
    rarity: 2, // RARE
    attack: 75,
    defense: 50,
    speed: 60,
    element: "Fire",
    isOfficialSet: false,
    creator: ethers.ZeroAddress,
    mintedAt: 0,
  };
}

describe("CardForgeNFT", function () {
  let nft: Awaited<ReturnType<typeof ethers.deployContract>>;
  let owner: Awaited<ReturnType<typeof ethers.getSigner>>;
  let user1: Awaited<ReturnType<typeof ethers.getSigner>>;
  let user2: Awaited<ReturnType<typeof ethers.getSigner>>;

  beforeEach(async function () {
    const signers = await ethers.getSigners();
    owner = signers[0];
    user1 = signers[1];
    user2 = signers[2];

    nft = await ethers.deployContract("CardForgeNFT", [owner.address]);
  });

  // ─── Admin minting ────────────────────────────────────────────────────────

  describe("mintOfficialCard", function () {
    it("owner can mint an official card to any address", async function () {
      await expect(
        nft.mintOfficialCard(user1.address, "ipfs://official/1", baseAttributes())
      ).to.emit(nft, "CardMinted").withArgs(0, user1.address, 2, true);

      expect(await nft.ownerOf(0)).to.equal(user1.address);
    });

    it("non-owner cannot mint official cards", async function () {
      const nftAsUser1 = nft.connect(user1) as typeof nft;
      await expect(
        nftAsUser1.mintOfficialCard(user1.address, "ipfs://1", baseAttributes())
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });

    it("minted attributes are stored correctly", async function () {
      const attrs = { ...baseAttributes(), attack: 99, defense: 1 };
      await nft.mintOfficialCard(user1.address, "ipfs://1", attrs);
      const stored = await nft.getCardAttributes(0);
      expect(stored.attack).to.equal(99);
      expect(stored.defense).to.equal(1);
      expect(stored.isOfficialSet).to.equal(true);
    });
  });

  describe("mintOfficialBatch", function () {
    it("mints multiple cards to different recipients", async function () {
      await nft.mintOfficialBatch(
        [user1.address, user2.address],
        ["ipfs://1", "ipfs://2"],
        [baseAttributes(), baseAttributes()]
      );
      expect(await nft.ownerOf(0)).to.equal(user1.address);
      expect(await nft.ownerOf(1)).to.equal(user2.address);
    });

    it("reverts on array length mismatch", async function () {
      await expect(
        nft.mintOfficialBatch([user1.address], ["ipfs://1", "ipfs://2"], [baseAttributes()])
      ).to.be.revertedWith("CardForgeNFT: array length mismatch");
    });
  });

  // ─── User minting ─────────────────────────────────────────────────────────

  describe("mintUserCard", function () {
    it("user can mint paying the fee", async function () {
      const nftAsUser1 = nft.connect(user1) as typeof nft;
      await expect(
        nftAsUser1.mintUserCard("ipfs://user/1", baseAttributes(), { value: MINT_FEE })
      ).to.emit(nft, "CardMinted").withArgs(0, user1.address, 2, false);

      expect(await nft.ownerOf(0)).to.equal(user1.address);
    });

    it("reverts when fee is insufficient", async function () {
      await nft.setMintFee(ethers.parseEther("0.001"));
      const nftAsUser1 = nft.connect(user1) as typeof nft;
      await expect(
        nftAsUser1.mintUserCard("ipfs://user/1", baseAttributes(), { value: 0n })
      ).to.be.revertedWith("CardForgeNFT: insufficient mint fee");
    });

    it("force-sets creator to msg.sender regardless of input", async function () {
      const nftAsUser1 = nft.connect(user1) as typeof nft;
      const attrs = { ...baseAttributes(), creator: owner.address };
      await nftAsUser1.mintUserCard("ipfs://user/1", attrs, { value: MINT_FEE });
      const stored = await nft.getCardAttributes(0);
      expect(stored.creator).to.equal(user1.address);
      expect(stored.isOfficialSet).to.equal(false);
    });

    it("refunds overpayment to buyer", async function () {
      const nftAsUser1 = nft.connect(user1) as typeof nft;
      const overpay = ethers.parseEther("0.01");
      const balanceBefore = await ethers.provider.getBalance(user1.address);
      const tx = await nftAsUser1.mintUserCard("ipfs://user/1", baseAttributes(), { value: overpay });
      const receipt = await tx.wait();
      const gasCost = receipt!.gasUsed * receipt!.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(user1.address);

      expect(balanceBefore - balanceAfter).to.be.closeTo(
        MINT_FEE + gasCost,
        ethers.parseEther("0.0001")
      );
    });

    it("reverts when minting is paused", async function () {
      await nft.pause();
      const nftAsUser1 = nft.connect(user1) as typeof nft;
      await expect(
        nftAsUser1.mintUserCard("ipfs://user/1", baseAttributes(), { value: MINT_FEE })
      ).to.be.revertedWithCustomError(nft, "EnforcedPause");
    });
  });

  // ─── Attribute validation ─────────────────────────────────────────────────

  describe("attribute validation", function () {
    it("rejects attack of 0", async function () {
      await expect(
        nft.mintOfficialCard(user1.address, "ipfs://1", { ...baseAttributes(), attack: 0 })
      ).to.be.revertedWith("CardForgeNFT: attack out of range");
    });

    it("rejects attack > 100", async function () {
      await expect(
        nft.mintOfficialCard(user1.address, "ipfs://1", { ...baseAttributes(), attack: 101 })
      ).to.be.revertedWith("CardForgeNFT: attack out of range");
    });

    it("rejects defense out of range", async function () {
      await expect(
        nft.mintOfficialCard(user1.address, "ipfs://1", { ...baseAttributes(), defense: 0 })
      ).to.be.revertedWith("CardForgeNFT: defense out of range");
    });

    it("rejects speed out of range", async function () {
      await expect(
        nft.mintOfficialCard(user1.address, "ipfs://1", { ...baseAttributes(), speed: 101 })
      ).to.be.revertedWith("CardForgeNFT: speed out of range");
    });
  });

  // ─── Queries ──────────────────────────────────────────────────────────────

  describe("getCardsByOwner", function () {
    it("returns all token IDs owned by an address", async function () {
      await nft.mintOfficialCard(user1.address, "ipfs://1", baseAttributes());
      await nft.mintOfficialCard(user1.address, "ipfs://2", baseAttributes());
      await nft.mintOfficialCard(user2.address, "ipfs://3", baseAttributes());

      const user1Cards = await nft.getCardsByOwner(user1.address);
      expect(user1Cards.length).to.equal(2);
      expect(user1Cards.map((id: bigint) => Number(id))).to.have.members([0, 1]);

      const user2Cards = await nft.getCardsByOwner(user2.address);
      expect(user2Cards.length).to.equal(1);
    });

    it("returns empty array for address with no cards", async function () {
      const cards = await nft.getCardsByOwner(user1.address);
      expect(cards.length).to.equal(0);
    });
  });

  // ─── Admin controls ───────────────────────────────────────────────────────

  describe("setMintFee", function () {
    it("owner can update the mint fee", async function () {
      const newFee = ethers.parseEther("0.005");
      await expect(nft.setMintFee(newFee))
        .to.emit(nft, "MintFeeUpdated")
        .withArgs(MINT_FEE, newFee);
      expect(await nft.mintFee()).to.equal(newFee);
    });
  });

  describe("withdrawFees", function () {
    it("owner can withdraw accumulated fees", async function () {
      await nft.setMintFee(ethers.parseEther("0.001"));
      const feeToPay = ethers.parseEther("0.001");
      const nftAsUser1 = nft.connect(user1) as typeof nft;
      await nftAsUser1.mintUserCard("ipfs://1", baseAttributes(), { value: feeToPay });
      const before = await ethers.provider.getBalance(owner.address);
      const tx = await nft.withdrawFees();
      const receipt = await tx.wait();
      const gasCost = receipt!.gasUsed * receipt!.gasPrice;
      const after = await ethers.provider.getBalance(owner.address);

      expect(after - before + gasCost).to.equal(feeToPay);
    });

    it("reverts when there are no fees to withdraw", async function () {
      await expect(nft.withdrawFees()).to.be.revertedWith("CardForgeNFT: no fees to withdraw");
    });
  });
});
