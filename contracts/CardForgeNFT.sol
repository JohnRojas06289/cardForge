// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interfaces/ICardForgeNFT.sol";

/**
 * @title CardForgeNFT
 * @notice ERC-721 contract for collectible trading cards with rarity tiers.
 *         Admin can mint official sets; any user can forge their own card for a fee.
 */
contract CardForgeNFT is
    ERC721URIStorage,
    ERC721Enumerable,
    Ownable,
    Pausable,
    ReentrancyGuard,
    ICardForgeNFT
{
    uint256 public constant MAX_SUPPLY = 10_000;
    uint256 public constant ATTRIBUTE_MIN = 1;
    uint256 public constant ATTRIBUTE_MAX = 100;
    uint256 public constant DEFAULT_MINT_FEE = 0 ether;

    uint256 public mintFee = DEFAULT_MINT_FEE;
    uint256 private _nextTokenId;

    mapping(uint256 => CardAttributes) private _cardAttributes;

    constructor(address initialOwner) ERC721("CardForgeNFT", "CFG") Ownable(initialOwner) {}

    // ─── Admin Minting ───────────────────────────────────────────────────────

    function mintOfficialCard(
        address to,
        string memory tokenURI,
        CardAttributes memory attributes
    ) external override onlyOwner whenNotPaused returns (uint256 tokenId) {
        _validateAttributes(attributes);
        attributes.isOfficialSet = true;
        if (attributes.mintedAt == 0) attributes.mintedAt = block.timestamp;
        tokenId = _mintCard(to, tokenURI, attributes, true);
    }

    function mintOfficialBatch(
        address[] memory recipients,
        string[] memory tokenURIs,
        CardAttributes[] memory attributes
    ) external override onlyOwner whenNotPaused {
        require(
            recipients.length == tokenURIs.length && recipients.length == attributes.length,
            "CardForgeNFT: array length mismatch"
        );
        require(
            _nextTokenId + recipients.length <= MAX_SUPPLY,
            "CardForgeNFT: would exceed max supply"
        );

        for (uint256 i = 0; i < recipients.length; ) {
            _validateAttributes(attributes[i]);
            attributes[i].isOfficialSet = true;
            if (attributes[i].mintedAt == 0) attributes[i].mintedAt = block.timestamp;
            _mintCard(recipients[i], tokenURIs[i], attributes[i], true);
            unchecked { ++i; }
        }
    }

    // ─── User Minting ────────────────────────────────────────────────────────

    function mintUserCard(
        string memory tokenURI,
        CardAttributes memory attributes
    ) external payable override whenNotPaused nonReentrant returns (uint256 tokenId) {
        require(msg.value >= mintFee, "CardForgeNFT: insufficient mint fee");
        _validateAttributes(attributes);

        // Force creator and timestamp — callers cannot spoof these
        attributes.creator = msg.sender;
        attributes.mintedAt = block.timestamp;
        attributes.isOfficialSet = false;

        tokenId = _mintCard(msg.sender, tokenURI, attributes, false);

        // Return any overpayment
        uint256 excess = msg.value - mintFee;
        if (excess > 0) {
            (bool sent, ) = payable(msg.sender).call{value: excess}("");
            require(sent, "CardForgeNFT: refund failed");
        }
    }

    // ─── View Functions ──────────────────────────────────────────────────────

    function getCardAttributes(uint256 tokenId) external view override returns (CardAttributes memory) {
        require(_ownerOf(tokenId) != address(0), "CardForgeNFT: token does not exist");
        return _cardAttributes[tokenId];
    }

    function getCardsByOwner(address owner) external view override returns (uint256[] memory) {
        uint256 balance = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](balance);
        for (uint256 i = 0; i < balance; ) {
            tokenIds[i] = tokenOfOwnerByIndex(owner, i);
            unchecked { ++i; }
        }
        return tokenIds;
    }

    function getTotalSupply() external view override returns (uint256) {
        return totalSupply();
    }

    // ─── Admin Configuration ─────────────────────────────────────────────────

    function setMintFee(uint256 newFee) external override onlyOwner {
        uint256 old = mintFee;
        mintFee = newFee;
        emit MintFeeUpdated(old, newFee);
    }

    function withdrawFees() external override onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "CardForgeNFT: no fees to withdraw");
        (bool sent, ) = payable(owner()).call{value: balance}("");
        require(sent, "CardForgeNFT: withdrawal failed");
        emit FeesWithdrawn(owner(), balance);
    }

    function pause() external override onlyOwner {
        _pause();
    }

    function unpause() external override onlyOwner {
        _unpause();
    }

    // ─── Internal ────────────────────────────────────────────────────────────

    function _mintCard(
        address to,
        string memory tokenURI,
        CardAttributes memory attributes,
        bool isOfficial
    ) internal returns (uint256 tokenId) {
        require(_nextTokenId < MAX_SUPPLY, "CardForgeNFT: max supply reached");

        tokenId = _nextTokenId;
        unchecked { ++_nextTokenId; }

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        _cardAttributes[tokenId] = attributes;

        emit CardMinted(tokenId, to, attributes.rarity, isOfficial);
    }

    function _validateAttributes(CardAttributes memory attributes) internal pure {
        require(
            attributes.attack >= ATTRIBUTE_MIN && attributes.attack <= ATTRIBUTE_MAX,
            "CardForgeNFT: attack out of range"
        );
        require(
            attributes.defense >= ATTRIBUTE_MIN && attributes.defense <= ATTRIBUTE_MAX,
            "CardForgeNFT: defense out of range"
        );
        require(
            attributes.speed >= ATTRIBUTE_MIN && attributes.speed <= ATTRIBUTE_MAX,
            "CardForgeNFT: speed out of range"
        );
    }

    // ─── ERC-721 Overrides ───────────────────────────────────────────────────

    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
