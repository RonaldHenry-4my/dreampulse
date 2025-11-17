// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title DreamAuraSBT - 睡眠成就的不可转让徽章
/// @notice 等价功能于 SleepBadgeSBT，但名称/方法已修改
contract DreamAuraSBT is ERC721, Ownable {
    error Bonded();
    error EmblemMinted();
    error InvalidTier();

    mapping(address => mapping(uint256 => bool)) public minted; // user => level => bool
    mapping(uint256 => uint256) public tierTokenId; // level => last tokenId
    mapping(uint256 => string) private _tokenURI;

    constructor() ERC721("DreamPulse Emblem", "DPE") Ownable(msg.sender) {}

    function _update(address to, uint256 tokenId, address auth) internal override returns (address from) {
        from = super._update(to, tokenId, auth);
        if (from != address(0) && to != address(0)) revert Bonded();
        return from;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        return _tokenURI[tokenId];
    }

    function _tierValid(uint256 level) internal pure returns (bool) {
        return (level == 1 || level == 30 || level == 100);
    }

    /// @notice 铸造不可转让徽章（等级 1/30/100），uri 为元数据
    function mintEmblem(uint256 level, string calldata uri) external returns (uint256 tokenId) {
        if (!_tierValid(level)) revert InvalidTier();
        if (minted[msg.sender][level]) revert EmblemMinted();
        minted[msg.sender][level] = true;
        tokenId = ++tierTokenId[level];
        uint256 composed = _composeTokenId(level, tokenId);
        _safeMint(msg.sender, composed);
        _tokenURI[composed] = uri;
    }

    function _composeTokenId(uint256 level, uint256 serial) internal pure returns (uint256) {
        return level * 1_000_000 + serial;
    }
}



