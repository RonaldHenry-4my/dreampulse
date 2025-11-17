// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {FHE, euint8, euint32, euint64, externalEuint8, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title DreamPulseFHE - FHEVM 上的隐私睡眠记录
/// @notice 与 SleepSyncFHE 等价功能，但命名与事件已重命名
contract DreamPulseFHE is ZamaEthereumConfig {
    struct SlumberEntry {
        uint256 startTime;      // unix seconds
        uint256 endTime;        // unix seconds
        euint8 score;           // 加密分数 (1..100)
        euint8 mood;            // 加密心情 (uint8)
        bytes32 noteHash;       // 备注哈希
        uint256 timestamp;      // 区块时间
        euint32 duration;       // 加密时长（秒）
    }

    mapping(address => mapping(uint256 => SlumberEntry)) private _entries;
    mapping(address => uint256) public slumberCount;
    mapping(address => euint64) private _sumDuration;
    mapping(address => euint32) private _sumScore;

    event SlumberLogged(address indexed user, uint256 indexed index, uint256 startTime, uint256 endTime);
    event SlumberDecryptionGranted(address indexed user, address indexed to, uint256 indexed index);
    event SummaryDecryptionGranted(address indexed user, address indexed to);

    /// @notice 记录一次睡眠（加密字段）
    function logSlumber(
        uint256 startTime,
        uint256 endTime,
        externalEuint32 durationExt,
        bytes calldata durationProof,
        externalEuint8 scoreExt,
        bytes calldata scoreProof,
        externalEuint8 moodExt,
        bytes calldata moodProof,
        bytes32 noteHash
    ) external {
        require(endTime > startTime, "Invalid time");

        euint32 duration = FHE.fromExternal(durationExt, durationProof);
        euint8 score = FHE.fromExternal(scoreExt, scoreProof);
        euint8 mood = FHE.fromExternal(moodExt, moodProof);

        uint256 idx = slumberCount[msg.sender];
        slumberCount[msg.sender] = idx + 1;

        _entries[msg.sender][idx] = SlumberEntry({
            startTime: startTime,
            endTime: endTime,
            score: score,
            mood: mood,
            noteHash: noteHash,
            timestamp: block.timestamp,
            duration: duration
        });

        _sumDuration[msg.sender] = FHE.add(_sumDuration[msg.sender], FHE.asEuint64(duration));
        _sumScore[msg.sender] = FHE.add(_sumScore[msg.sender], FHE.asEuint32(score));

        FHE.allowThis(score);
        FHE.allowThis(mood);
        FHE.allowThis(duration);
        FHE.allow(score, msg.sender);
        FHE.allow(mood, msg.sender);
        FHE.allow(duration, msg.sender);

        FHE.allowThis(_sumDuration[msg.sender]);
        FHE.allowThis(_sumScore[msg.sender]);
        FHE.allow(_sumDuration[msg.sender], msg.sender);
        FHE.allow(_sumScore[msg.sender], msg.sender);

        emit SlumberLogged(msg.sender, idx, startTime, endTime);
    }

    /// @notice 授权某地址解密指定索引的记录
    function authorizeSlumberDecryption(uint256 index, address to) external {
        require(index < slumberCount[msg.sender], "Index out of bounds");
        require(to != address(0), "Invalid address");
        SlumberEntry storage r = _entries[msg.sender][index];
        FHE.allow(r.score, to);
        FHE.allow(r.mood, to);
        FHE.allow(r.duration, to);
        emit SlumberDecryptionGranted(msg.sender, to, index);
    }

    /// @notice 授权某地址解密聚合统计
    function authorizeSummaryDecryption(address to) external {
        require(to != address(0), "Invalid address");
        FHE.allow(_sumDuration[msg.sender], to);
        FHE.allow(_sumScore[msg.sender], to);
        emit SummaryDecryptionGranted(msg.sender, to);
    }

    /// @notice 获取一条睡眠记录（加密字段为 FHE 句柄）
    function getSlumber(address user, uint256 index) external view returns (
        uint256 startTime,
        uint256 endTime,
        euint8 score,
        euint8 mood,
        bytes32 noteHash,
        uint256 timestamp,
        euint32 duration
    ) {
        require(index < slumberCount[user], "Index out of bounds");
        SlumberEntry storage r = _entries[user][index];
        return (r.startTime, r.endTime, r.score, r.mood, r.noteHash, r.timestamp, r.duration);
    }

    /// @notice 获取用户的加密聚合统计
    function getEncryptedSummary(address user) external view returns (
        euint64 sumDuration,
        euint32 sumScore,
        uint256 totalRecords
    ) {
        return (_sumDuration[user], _sumScore[user], slumberCount[user]);
    }
}


