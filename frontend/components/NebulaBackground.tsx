"use client";

import { motion } from "framer-motion";

export default function NebulaBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <svg className="absolute inset-0 w-full h-full opacity-60" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="g1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#5aa2ff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#5aa2ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="g2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f094ff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#f094ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="20%" cy="20%" r="35%" fill="url(#g1)" />
        <circle cx="80%" cy="30%" r="30%" fill="url(#g2)" />
      </svg>
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
      />
    </div>
  );
}



