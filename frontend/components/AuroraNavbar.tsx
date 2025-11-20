"use client";

import { motion } from "framer-motion";

type AuroraNavbarProps = {
  currentPage: string;
  onNavigate: (page: string) => void;
  isConnected: boolean;
  address?: string;
  onConnect: () => void;
};

export default function AuroraNavbar({ currentPage, onNavigate, isConnected, address, onConnect }: AuroraNavbarProps) {
  const navItems = [
    { id: "overview", label: "Overview", icon: "◈" },
    { id: "records", label: "My Records", icon: "☰" },
    { id: "record", label: "Log Sleep", icon: "◉" },
    { id: "insights", label: "Insights", icon: "◐" },
    { id: "emblems", label: "Emblems", icon: "◆" },
  ];

  return (
    <div className="sidebar fixed left-0 top-0 bottom-0 w-64 flex flex-col z-50">
      {/* Logo */}
      <div className="p-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="text-4xl">💫</div>
          <div>
            <div className="neon-text text-2xl font-extrabold tracking-tight">DreamPulse</div>
            <div className="text-xs text-gray-500 mt-1">Sleep Data Pulse</div>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-8">
        {navItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onNavigate(item.id)}
            className={`sidebar-item ${currentPage === item.id ? "active" : ""}`}
          >
            <span className="text-2xl">{item.icon}</span>
            <span className="text-base font-medium">{item.label}</span>
          </motion.div>
        ))}
      </nav>

      {/* Wallet Section */}
      <div className="p-6 border-t border-gray-800">
        {isConnected ? (
          <div className="neon-card p-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-400 mb-1">Connected</div>
                <div className="text-sm font-mono truncate text-cyan-300">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <button onClick={onConnect} className="neon-btn w-full relative z-10">
            <span className="relative z-10">Connect Wallet</span>
          </button>
        )}
      </div>
    </div>
  );
}
