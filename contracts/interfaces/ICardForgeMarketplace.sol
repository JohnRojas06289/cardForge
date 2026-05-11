// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ICardForgeMarketplace {
    struct Listing {
        uint256 tokenId;
        address seller;
        uint256 price;
        bool isActive;
        uint256 listedAt;
    }

    event CardListed(uint256 indexed tokenId, address indexed seller, uint256 price);
    event CardSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price);
    event ListingCancelled(uint256 indexed tokenId, address indexed seller);
    event PriceUpdated(uint256 indexed tokenId, uint256 oldPrice, uint256 newPrice);
    event MarketplaceFeeUpdated(uint256 oldFee, uint256 newFee);

    function listCard(uint256 tokenId, uint256 price) external;
    function buyCard(uint256 tokenId) external payable;
    function cancelListing(uint256 tokenId) external;
    function updatePrice(uint256 tokenId, uint256 newPrice) external;
    function getListing(uint256 tokenId) external view returns (Listing memory);
    function getActiveListings() external view returns (uint256[] memory tokenIds);
    function getListingsBySeller(address seller) external view returns (uint256[] memory);
    function setMarketplaceFee(uint256 newFeePercent) external;
    function withdrawFees() external;
    function pause() external;
    function unpause() external;
}
