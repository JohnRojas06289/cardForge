// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "./interfaces/ICardForgeMarketplace.sol";

/**
 * @title CardForgeMarketplace
 * @notice Peer-to-peer marketplace for CardForgeNFT cards.
 *         Sellers list cards at a fixed ETH price; a configurable fee is retained on each sale.
 */
contract CardForgeMarketplace is Ownable, Pausable, ReentrancyGuard, ICardForgeMarketplace {
    uint256 public constant MAX_FEE_BASIS_POINTS = 1000; // 10% ceiling
    uint256 public constant BASIS_POINTS = 10_000;
    uint256 public constant DEFAULT_FEE_BASIS_POINTS = 250; // 2.5%

    IERC721 public immutable nftContract;
    uint256 public marketplaceFee = DEFAULT_FEE_BASIS_POINTS;
    uint256 private _accumulatedFees;

    // tokenId → Listing
    mapping(uint256 => Listing) private _listings;

    // Tracks all token IDs that have ever been listed so we can scan for active ones
    uint256[] private _listedTokenIds;
    // Deduplicate entries when a token is relisted after cancellation
    mapping(uint256 => bool) private _tokenEverListed;

    constructor(address initialOwner, address nftContractAddress) Ownable(initialOwner) {
        require(nftContractAddress != address(0), "CardForgeMarketplace: zero address");
        nftContract = IERC721(nftContractAddress);
    }

    // ─── Seller Actions ──────────────────────────────────────────────────────

    function listCard(uint256 tokenId, uint256 price) external override whenNotPaused {
        require(nftContract.ownerOf(tokenId) == msg.sender, "CardForgeMarketplace: not the owner");
        require(
            nftContract.getApproved(tokenId) == address(this) ||
            nftContract.isApprovedForAll(msg.sender, address(this)),
            "CardForgeMarketplace: marketplace not approved"
        );
        require(!_listings[tokenId].isActive, "CardForgeMarketplace: already listed");

        _listings[tokenId] = Listing({
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            isActive: true,
            listedAt: block.timestamp
        });

        if (!_tokenEverListed[tokenId]) {
            _tokenEverListed[tokenId] = true;
            _listedTokenIds.push(tokenId);
        }

        emit CardListed(tokenId, msg.sender, price);
    }

    function cancelListing(uint256 tokenId) external override {
        Listing storage listing = _listings[tokenId];
        require(listing.isActive, "CardForgeMarketplace: listing not active");
        require(listing.seller == msg.sender, "CardForgeMarketplace: not the seller");

        listing.isActive = false;
        emit ListingCancelled(tokenId, msg.sender);
    }

    function updatePrice(uint256 tokenId, uint256 newPrice) external override {
        Listing storage listing = _listings[tokenId];
        require(listing.isActive, "CardForgeMarketplace: listing not active");
        require(listing.seller == msg.sender, "CardForgeMarketplace: not the seller");

        uint256 oldPrice = listing.price;
        listing.price = newPrice;
        emit PriceUpdated(tokenId, oldPrice, newPrice);
    }

    // ─── Buyer Action ────────────────────────────────────────────────────────

    /**
     * @notice Buy a listed card. Uses Checks-Effects-Interactions: all state changes
     *         happen before external calls (NFT transfer and ETH sends).
     */
    function buyCard(uint256 tokenId) external payable override nonReentrant whenNotPaused {
        Listing storage listing = _listings[tokenId];
        require(listing.isActive, "CardForgeMarketplace: listing not active");
        require(msg.value >= listing.price, "CardForgeMarketplace: insufficient payment");
        require(msg.sender != listing.seller, "CardForgeMarketplace: seller cannot buy own card");

        address seller = listing.seller;
        uint256 price = listing.price;

        // Effects — mark inactive before any external calls
        listing.isActive = false;

        uint256 fee = (price * marketplaceFee) / BASIS_POINTS;
        uint256 sellerProceeds = price - fee;
        _accumulatedFees += fee;

        emit CardSold(tokenId, seller, msg.sender, price);

        // Interactions — NFT first, then ETH
        nftContract.safeTransferFrom(seller, msg.sender, tokenId);

        (bool sellerPaid, ) = payable(seller).call{value: sellerProceeds}("");
        require(sellerPaid, "CardForgeMarketplace: seller payment failed");

        // Return overpayment to buyer
        uint256 excess = msg.value - price;
        if (excess > 0) {
            (bool refunded, ) = payable(msg.sender).call{value: excess}("");
            require(refunded, "CardForgeMarketplace: refund failed");
        }
    }

    // ─── View Functions ──────────────────────────────────────────────────────

    function getListing(uint256 tokenId) external view override returns (Listing memory) {
        return _listings[tokenId];
    }

    function getActiveListings() external view override returns (uint256[] memory tokenIds) {
        uint256 activeCount;
        for (uint256 i = 0; i < _listedTokenIds.length; ) {
            if (_listings[_listedTokenIds[i]].isActive) {
                unchecked { ++activeCount; }
            }
            unchecked { ++i; }
        }

        tokenIds = new uint256[](activeCount);
        uint256 idx;
        for (uint256 i = 0; i < _listedTokenIds.length; ) {
            uint256 tid = _listedTokenIds[i];
            if (_listings[tid].isActive) {
                tokenIds[idx] = tid;
                unchecked { ++idx; }
            }
            unchecked { ++i; }
        }
    }

    function getListingsBySeller(address seller) external view override returns (uint256[] memory) {
        uint256 count;
        for (uint256 i = 0; i < _listedTokenIds.length; ) {
            Listing storage l = _listings[_listedTokenIds[i]];
            if (l.isActive && l.seller == seller) {
                unchecked { ++count; }
            }
            unchecked { ++i; }
        }

        uint256[] memory result = new uint256[](count);
        uint256 idx;
        for (uint256 i = 0; i < _listedTokenIds.length; ) {
            uint256 tid = _listedTokenIds[i];
            Listing storage l = _listings[tid];
            if (l.isActive && l.seller == seller) {
                result[idx] = tid;
                unchecked { ++idx; }
            }
            unchecked { ++i; }
        }
        return result;
    }

    function accumulatedFees() external view returns (uint256) {
        return _accumulatedFees;
    }

    // ─── Admin Configuration ─────────────────────────────────────────────────

    function setMarketplaceFee(uint256 newFeePercent) external override onlyOwner {
        require(newFeePercent <= MAX_FEE_BASIS_POINTS, "CardForgeMarketplace: fee too high");
        uint256 old = marketplaceFee;
        marketplaceFee = newFeePercent;
        emit MarketplaceFeeUpdated(old, newFeePercent);
    }

    function withdrawFees() external override onlyOwner nonReentrant {
        uint256 amount = _accumulatedFees;
        require(amount > 0, "CardForgeMarketplace: no fees to withdraw");
        _accumulatedFees = 0;
        (bool sent, ) = payable(owner()).call{value: amount}("");
        require(sent, "CardForgeMarketplace: withdrawal failed");
    }

    function pause() external override onlyOwner {
        _pause();
    }

    function unpause() external override onlyOwner {
        _unpause();
    }
}
