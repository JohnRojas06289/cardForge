import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

const MINT_FEE = ethers.parseEther("0.001");
const LISTING_PRICE = ethers.parseEther("0.1");
const DEFAULT_FEE_BP = 250n;

function baseAttributes() {
  return {
    name: "Shadow Blade",
    rarity: 3, // EPIC
    attack: 80,
    defense: 40,
    speed: 90,
    element: "Shadow",
    isOfficialSet: false,
    creator: ethers.ZeroAddress,
    mintedAt: 0,
  };
}

describe("CardForgeMarketplace", function () {
  let nft: Awaited<ReturnType<typeof ethers.deployContract>>;
  let marketplace: Awaited<ReturnType<typeof ethers.deployContract>>;
  let owner: Awaited<ReturnType<typeof ethers.getSigner>>;
  let seller: Awaited<ReturnType<typeof ethers.getSigner>>;
  let buyer: Awaited<ReturnType<typeof ethers.getSigner>>;
  let other: Awaited<ReturnType<typeof ethers.getSigner>>;

  async function mintAndApprove(tokenId: number): Promise<void> {
    await nft.mintOfficialCard(seller.address, `ipfs://${tokenId}`, baseAttributes());
    const nftAsSeller = nft.connect(seller) as typeof nft;
    await nftAsSeller.approve(await marketplace.getAddress(), tokenId);
  }

  beforeEach(async function () {
    const signers = await ethers.getSigners();
    owner = signers[0];
    seller = signers[1];
    buyer = signers[2];
    other = signers[3];

    nft = await ethers.deployContract("CardForgeNFT", [owner.address]);
    marketplace = await ethers.deployContract("CardForgeMarketplace", [
      owner.address,
      await nft.getAddress(),
    ]);
  });

  // ─── Listing ─────────────────────────────────────────────────────────────

  describe("listCard", function () {
    it("seller can list an approved card", async function () {
      await mintAndApprove(0);
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await expect(mktAsSeller.listCard(0, LISTING_PRICE))
        .to.emit(marketplace, "CardListed")
        .withArgs(0, seller.address, LISTING_PRICE);

      const listing = await marketplace.getListing(0);
      expect(listing.isActive).to.equal(true);
      expect(listing.price).to.equal(LISTING_PRICE);
      expect(listing.seller).to.equal(seller.address);
    });

    it("reverts if caller is not the NFT owner", async function () {
      await mintAndApprove(0);
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      await expect(mktAsBuyer.listCard(0, LISTING_PRICE))
        .to.be.revertedWith("CardForgeMarketplace: not the owner");
    });

    it("reverts if marketplace has no approval", async function () {
      await nft.mintOfficialCard(seller.address, "ipfs://0", baseAttributes());
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await expect(mktAsSeller.listCard(0, LISTING_PRICE))
        .to.be.revertedWith("CardForgeMarketplace: marketplace not approved");
    });

    it("reverts if card is already listed", async function () {
      await mintAndApprove(0);
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.listCard(0, LISTING_PRICE);
      await expect(mktAsSeller.listCard(0, LISTING_PRICE))
        .to.be.revertedWith("CardForgeMarketplace: already listed");
    });
  });

  // ─── Buying ──────────────────────────────────────────────────────────────

  describe("buyCard", function () {
    beforeEach(async function () {
      await mintAndApprove(0);
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.listCard(0, LISTING_PRICE);
    });

    it("buyer receives NFT and seller receives proceeds minus fee", async function () {
      const sellerBefore = await ethers.provider.getBalance(seller.address);
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      await mktAsBuyer.buyCard(0, { value: LISTING_PRICE });

      expect(await nft.ownerOf(0)).to.equal(buyer.address);

      const fee = (LISTING_PRICE * DEFAULT_FEE_BP) / 10_000n;
      const sellerProceeds = LISTING_PRICE - fee;
      const sellerAfter = await ethers.provider.getBalance(seller.address);

      expect(sellerAfter - sellerBefore).to.equal(sellerProceeds);
    });

    it("fee accumulates in marketplace contract", async function () {
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      await mktAsBuyer.buyCard(0, { value: LISTING_PRICE });

      const fee = (LISTING_PRICE * DEFAULT_FEE_BP) / 10_000n;
      expect(await marketplace.accumulatedFees()).to.equal(fee);
    });

    it("listing becomes inactive after purchase", async function () {
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      await mktAsBuyer.buyCard(0, { value: LISTING_PRICE });
      const listing = await marketplace.getListing(0);
      expect(listing.isActive).to.equal(false);
    });

    it("refunds overpayment to buyer", async function () {
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      const overpay = ethers.parseEther("1");
      const balanceBefore = await ethers.provider.getBalance(buyer.address);
      const tx = await mktAsBuyer.buyCard(0, { value: overpay });
      const receipt = await tx.wait();
      const gasCost = receipt!.gasUsed * receipt!.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(buyer.address);

      expect(balanceBefore - balanceAfter).to.be.closeTo(
        LISTING_PRICE + gasCost,
        ethers.parseEther("0.0001")
      );
    });

    it("reverts if payment is insufficient", async function () {
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      await expect(mktAsBuyer.buyCard(0, { value: LISTING_PRICE - 1n }))
        .to.be.revertedWith("CardForgeMarketplace: insufficient payment");
    });

    it("reverts if listing is not active", async function () {
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.cancelListing(0);
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      await expect(mktAsBuyer.buyCard(0, { value: LISTING_PRICE }))
        .to.be.revertedWith("CardForgeMarketplace: listing not active");
    });

    it("seller cannot buy their own card", async function () {
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await expect(mktAsSeller.buyCard(0, { value: LISTING_PRICE }))
        .to.be.revertedWith("CardForgeMarketplace: seller cannot buy own card");
    });

    it("reverts when paused", async function () {
      await marketplace.pause();
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      await expect(mktAsBuyer.buyCard(0, { value: LISTING_PRICE }))
        .to.be.revertedWithCustomError(marketplace, "EnforcedPause");
    });
  });

  // ─── Cancel listing ───────────────────────────────────────────────────────

  describe("cancelListing", function () {
    beforeEach(async function () {
      await mintAndApprove(0);
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.listCard(0, LISTING_PRICE);
    });

    it("seller can cancel their listing", async function () {
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await expect(mktAsSeller.cancelListing(0))
        .to.emit(marketplace, "ListingCancelled")
        .withArgs(0, seller.address);

      const listing = await marketplace.getListing(0);
      expect(listing.isActive).to.equal(false);
    });

    it("non-seller cannot cancel", async function () {
      const mktAsOther = marketplace.connect(other) as typeof marketplace;
      await expect(mktAsOther.cancelListing(0))
        .to.be.revertedWith("CardForgeMarketplace: not the seller");
    });

    it("cannot cancel an already-inactive listing", async function () {
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.cancelListing(0);
      await expect(mktAsSeller.cancelListing(0))
        .to.be.revertedWith("CardForgeMarketplace: listing not active");
    });
  });

  // ─── Update price ─────────────────────────────────────────────────────────

  describe("updatePrice", function () {
    beforeEach(async function () {
      await mintAndApprove(0);
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.listCard(0, LISTING_PRICE);
    });

    it("seller can update the price", async function () {
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      const newPrice = ethers.parseEther("0.2");
      await expect(mktAsSeller.updatePrice(0, newPrice))
        .to.emit(marketplace, "PriceUpdated")
        .withArgs(0, LISTING_PRICE, newPrice);

      const listing = await marketplace.getListing(0);
      expect(listing.price).to.equal(newPrice);
    });

    it("non-seller cannot update price", async function () {
      const mktAsOther = marketplace.connect(other) as typeof marketplace;
      await expect(mktAsOther.updatePrice(0, ethers.parseEther("0.2")))
        .to.be.revertedWith("CardForgeMarketplace: not the seller");
    });
  });

  // ─── Query functions ──────────────────────────────────────────────────────

  describe("getActiveListings", function () {
    it("returns only active listing token IDs", async function () {
      await mintAndApprove(0);
      await mintAndApprove(1);
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.listCard(0, LISTING_PRICE);
      await mktAsSeller.listCard(1, LISTING_PRICE);
      await mktAsSeller.cancelListing(0);

      const active = await marketplace.getActiveListings();
      expect(active.map(Number)).to.deep.equal([1]);
    });
  });

  describe("getListingsBySeller", function () {
    it("returns active listings for a given seller", async function () {
      await mintAndApprove(0);
      await mintAndApprove(1);
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.listCard(0, LISTING_PRICE);
      await mktAsSeller.listCard(1, LISTING_PRICE);

      const sellerListings = await marketplace.getListingsBySeller(seller.address);
      expect(sellerListings.map(Number)).to.have.members([0, 1]);
    });
  });

  // ─── Admin: fees ─────────────────────────────────────────────────────────

  describe("setMarketplaceFee", function () {
    it("owner can set a new fee", async function () {
      await expect(marketplace.setMarketplaceFee(500))
        .to.emit(marketplace, "MarketplaceFeeUpdated")
        .withArgs(250, 500);
    });

    it("reverts if fee exceeds 10%", async function () {
      await expect(marketplace.setMarketplaceFee(1001))
        .to.be.revertedWith("CardForgeMarketplace: fee too high");
    });
  });

  describe("withdrawFees", function () {
    it("owner can withdraw accumulated fees", async function () {
      await mintAndApprove(0);
      const mktAsSeller = marketplace.connect(seller) as typeof marketplace;
      await mktAsSeller.listCard(0, LISTING_PRICE);
      const mktAsBuyer = marketplace.connect(buyer) as typeof marketplace;
      await mktAsBuyer.buyCard(0, { value: LISTING_PRICE });

      const fee = (LISTING_PRICE * DEFAULT_FEE_BP) / 10_000n;
      const ownerBefore = await ethers.provider.getBalance(owner.address);
      const tx = await marketplace.withdrawFees();
      const receipt = await tx.wait();
      const gasCost = receipt!.gasUsed * receipt!.gasPrice;
      const ownerAfter = await ethers.provider.getBalance(owner.address);

      expect(ownerAfter - ownerBefore + gasCost).to.equal(fee);
      expect(await marketplace.accumulatedFees()).to.equal(0);
    });

    it("reverts when no fees accumulated", async function () {
      await expect(marketplace.withdrawFees())
        .to.be.revertedWith("CardForgeMarketplace: no fees to withdraw");
    });
  });
});
