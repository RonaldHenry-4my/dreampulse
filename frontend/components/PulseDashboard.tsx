"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

type PulseDashboardProps = {
  stats: {
    avgSleepDuration: number;
    consecutiveDays: number;
    latestScore: number;
    totalRecords: number;
  };
  onNavigateToRecord: () => void;
};

export default function PulseDashboard({ stats, onNavigateToRecord }: PulseDashboardProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setTimeout(() => setProgress(stats.latestScore || 0), 300);
  }, [stats.latestScore]);

  const hoursSlept = (stats.avgSleepDuration / 3600).toFixed(1);
  const scorePercent = (progress / 100) * 283;

  return (
    <div className="space-y-8 slide-fade-in">
      {/* Header */}
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-black mb-3"
        >
          <span className="neon-text">Your Sleep Pulse</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-400 text-lg"
        >
          Track your nightly rhythm and take control of your body clock
        </motion.p>
      </div>

      {/* 主要内容区：左右分栏 */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: ring progress + key metrics */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 neon-card p-10 flex flex-col lg:flex-row items-center gap-12"
        >
          {/* Ring chart */}
          <div className="relative flex-shrink-0">
            <svg width="200" height="200" className="glow-ring">
              {/* Base circle */}
              <circle
                cx="100"
                cy="100"
                r="45"
                fill="none"
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="10"
              />
              {/* Progress circle */}
              <circle
                cx="100"
                cy="100"
                r="45"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray="283"
                strokeDashoffset={283 - scorePercent}
                transform="rotate(-90 100 100)"
                style={{ transition: "stroke-dashoffset 1s ease" }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff006e" />
                  <stop offset="50%" stopColor="#8338ec" />
                  <stop offset="100%" stopColor="#00f5ff" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-5xl font-black neon-text">{progress}</div>
              <div className="text-sm text-gray-400 mt-1">Latest Score</div>
            </div>
          </div>

          {/* Key metrics */}
          <div className="flex-1 space-y-6">
            <div>
              <div className="text-gray-400 text-sm mb-2">Average Sleep</div>
              <div className="text-4xl font-bold text-white flex items-baseline gap-2">
                <span className="neon-text">{hoursSlept}</span>
                <span className="text-2xl text-gray-500">h</span>
              </div>
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-pink-500 to-transparent opacity-30"></div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-gray-400 text-sm mb-1">Streak</div>
                <div className="text-3xl font-bold text-cyan-300">{stats.consecutiveDays}</div>
              </div>
              <div>
                <div className="text-gray-400 text-sm mb-1">Total Records</div>
                <div className="text-3xl font-bold text-purple-300">{stats.totalRecords}</div>
              </div>
            </div>
            <button
              onClick={onNavigateToRecord}
              className="neon-btn w-full mt-4 relative z-10"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <span>Log Now</span>
                <span className="text-xl">→</span>
              </span>
            </button>
          </div>
        </motion.div>

        {/* Right: quick action cards */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4"
        >
          {[
            { icon: "◉", title: "Quick Log", desc: "Finish today’s entry in 10s", color: "from-pink-500 to-rose-500" },
            { icon: "◐", title: "Insights", desc: "View your sleep trends", color: "from-cyan-500 to-blue-500" },
            { icon: "◆", title: "Mint Emblem", desc: "Unlock achievement NFT", color: "from-purple-500 to-indigo-500" },
          ].map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="neon-card p-6 cursor-pointer group"
            >
              <div className="flex items-start gap-4">
                <div className={`text-4xl p-3 rounded-xl bg-gradient-to-br ${card.color} bg-opacity-20`}>
                  {card.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-1 group-hover:text-cyan-300 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-400">{card.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Bottom: suggestions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="neon-card p-6"
      >
        <div className="flex items-center gap-4">
          <div className="text-3xl">💡</div>
          <div className="flex-1">
            <h4 className="font-semibold text-lg mb-1">Today’s Tip</h4>
            <p className="text-gray-400 text-sm">
              {stats.avgSleepDuration > 0
                ? `Keep a regular routine and aim for ${Math.ceil(Number(hoursSlept))} hours per night.`
                : "Start by logging your first sleep to build a healthy record."}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

