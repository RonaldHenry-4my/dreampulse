"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { DreamAuraABI } from "@/abi/DreamAuraABI";
import { DreamAuraAddresses } from "@/abi/DreamAuraAddresses";

type PulseEmblemsProps = {
  signer: any;
  chainId: number | undefined;
  currentStreak: number;
  onMint: (tier: number) => void;
  isMinting: boolean;
};

export default function PulseEmblems({ signer, chainId, currentStreak, onMint, isMinting }: PulseEmblemsProps) {
  const [mintedMap, setMintedMap] = useState<Record<number, boolean>>({});

  const tiers = [
    {
      tier: 1,
      name: "Awakener",
      requirement: 1,
      icon: "🌟",
      color: "from-blue-500 to-cyan-400",
      description: "Complete your first sleep log",
    },
    {
      tier: 30,
      name: "Night Watcher",
      requirement: 30,
      icon: "🔥",
      color: "from-orange-500 to-red-400",
      description: "Log sleep for 30 consecutive days",
    },
    {
      tier: 100,
      name: "Dream Master",
      requirement: 100,
      icon: "👑",
      color: "from-purple-500 to-pink-400",
      description: "Log sleep for 100 consecutive days",
    },
  ];

  // 从链上读取实际已拥有的徽章（不再根据连续天数自动拥有）
  useEffect(() => {
    const loadMinted = async () => {
      try {
        if (!signer || !chainId) return;
        const info = DreamAuraAddresses[chainId.toString() as keyof typeof DreamAuraAddresses];
        if (!info?.address) return;
        const c = new ethers.Contract(info.address, DreamAuraABI.abi, signer);
        const user = await signer.getAddress();
        const result: Record<number, boolean> = {};
        for (const t of [1, 30, 100]) {
          try {
            result[t] = Boolean(await c.minted(user, t));
          } catch {
            result[t] = false;
          }
        }
        setMintedMap(result);
      } catch {
        // ignore
      }
    };
    loadMinted();
  }, [signer, chainId, isMinting]);

  const canMint = (requirement: number) => {
    return currentStreak >= requirement && !mintedMap[requirement];
  };

  return (
    <div className="space-y-8 slide-fade-in">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-5xl font-black mb-3">
          <span className="neon-text">Achievement Emblems</span>
        </h1>
        <p className="text-gray-400 text-lg">
          Mint your sleep achievement NFTs and showcase your consistency.
        </p>
      </motion.div>

      {/* 当前进度 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="neon-card p-8"
      >
        <div className="flex items-center gap-6">
          <div className="text-6xl">🎯</div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold mb-2">Current Streak</h3>
            <div className="flex items-baseline gap-3">
              <span className="text-5xl font-black neon-text">{currentStreak}</span>
              <span className="text-2xl text-gray-400">days</span>
            </div>
            <p className="text-gray-400 text-sm mt-2">
              {currentStreak < 1 && "Start by logging your first sleep!"}
              {currentStreak >= 1 && currentStreak < 30 && `${30 - currentStreak} days to the next emblem`}
              {currentStreak >= 30 && currentStreak < 100 && `${100 - currentStreak} days to the ultimate emblem`}
              {currentStreak >= 100 && "All emblems unlocked!"}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Emblems grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {tiers.map((emblem, index) => {
          const owned = Boolean(mintedMap[emblem.tier]);
          const canMintNow = canMint(emblem.tier);
          const locked = currentStreak < emblem.requirement;

          return (
            <motion.div
              key={emblem.tier}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className={`neon-card p-8 text-center space-y-4 relative overflow-hidden ${
                locked ? "opacity-50" : ""
              }`}
            >
              {/* Glow background */}
              {owned && (
                <div
                  className="absolute inset-0 opacity-10 animate-pulse"
                  style={{
                    background: `radial-gradient(circle at 50% 50%, rgba(255, 0, 110, 0.3), transparent)`,
                  }}
                />
              )}

              <div className="relative z-10">
                {/* Icon */}
                <div
                  className={`text-7xl mb-4 inline-block p-6 rounded-full bg-gradient-to-br ${emblem.color} bg-opacity-20`}
                >
                  {locked ? "🔒" : emblem.icon}
                </div>

                {/* Name */}
                <h3 className="text-2xl font-bold mb-2">
                  {emblem.name}
                  {owned && <span className="ml-2 text-green-400">✓</span>}
                </h3>

                {/* Requirement */}
                <div className="text-sm text-gray-400 mb-4">
                  {emblem.description}
                </div>

                {/* Progress */}
                {!owned && (
                  <div className="mb-4">
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${emblem.color} transition-all duration-1000`}
                        style={{
                          width: `${Math.min(
                            (currentStreak / emblem.requirement) * 100,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      {currentStreak} / {emblem.requirement} days
                    </div>
                  </div>
                )}

                {/* Button */}
                {owned ? (
                  <div className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500/20 text-green-300 text-sm font-semibold">
                    <span>✓</span>
                    <span>Owned</span>
                  </div>
                ) : canMintNow ? (
                  <button
                    onClick={() => onMint(emblem.tier)}
                    disabled={isMinting}
                    className="neon-btn relative z-10 disabled:opacity-50"
                  >
                    <span className="relative z-10">
                      {isMinting ? "Minting..." : "🎁 Mint Now"}
                    </span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-gray-700 text-gray-500 text-sm font-semibold">
                    <span>🔒</span>
                    <span>Locked</span>
                  </div>
                )}

                {/* Rarity */}
                <div className="mt-4 pt-4 border-t border-gray-800">
                  <div className="text-xs text-gray-500">Rarity</div>
                  <div className="flex justify-center gap-1 mt-1">
                    {Array.from({ length: Math.ceil(emblem.tier / 33) }).map((_, i) => (
                      <span key={i} className="text-yellow-500">⭐</span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* NFT info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="neon-card p-8"
      >
        <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
          <span>ℹ️</span>
          <span>About Emblem NFTs</span>
        </h3>
        <div className="space-y-3 text-gray-400 text-sm">
          <p>• All emblems are <span className="text-cyan-300 font-semibold">Soulbound Tokens (SBT)</span>, non‑transferable and bound to your wallet.</p>
          <p>• Each tier can be minted only once per address, emphasizing uniqueness and scarcity.</p>
          <p>• Metadata is stored on-chain and includes achievement time and streak.</p>
          <p>• Minting requires a small gas fee for on-chain storage and verification.</p>
        </div>
      </motion.div>
    </div>
  );
}

