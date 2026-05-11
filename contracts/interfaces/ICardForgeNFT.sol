// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ICardForgeNFT {
    enum Rarity { COMMON, UNCOMMON, RARE, EPIC, LEGENDARY }

    struct CardAttributes {
        string name;
        Rarity rarity;
        uint256 attack;
        uint256 defense;
        uint256 speed;
        string element;
        bool isOfficialSet;
        address creator;
        uint256 mintedAt;
    }

    event CardMinted(uint256 indexed tokenId, address indexed to, Rarity rarity, bool isOfficialSet);
    event MintFeeUpdated(uint256 oldFee, uint256 newFee);
    event FeesWithdrawn(address indexed to, uint256 amount);

    function mintOfficialCard(
        address to,
        string memory tokenURI,
        CardAttributes memory attributes
    ) external returns (uint256 tokenId);

    function mintOfficialBatch(
        address[] memory recipients,
        string[] memory tokenURIs,
        CardAttributes[] memory attributes
    ) external;

    function mintUserCard(
        string memory tokenURI,
        CardAttributes memory attributes
    ) external payable returns (uint256 tokenId);

    function getCardAttributes(uint256 tokenId) external view returns (CardAttributes memory);
    function getCardsByOwner(address owner) external view returns (uint256[] memory);
    function getTotalSupply() external view returns (uint256);
    function setMintFee(uint256 newFee) external;
    function withdrawFees() external;
    function pause() external;
    function unpause() external;
}
