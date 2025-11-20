"use client";

import { useState } from "react";
import { motion } from "framer-motion";

type PulseRecordSleepProps = {
  onSubmit: (data: {
    startTime: string;
    endTime: string;
    score: number;
    mood: number;
    note: string;
  }) => void;
  isSubmitting: boolean;
};

export default function PulseRecordSleep({ onSubmit, isSubmitting }: PulseRecordSleepProps) {
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [score, setScore] = useState(75);
  const [mood, setMood] = useState(3);
  const [note, setNote] = useState("");

  const moods = [
    { value: 1, emoji: "😫", label: "Very Poor" },
    { value: 2, emoji: "😕", label: "Poor" },
    { value: 3, emoji: "😐", label: "Neutral" },
    { value: 4, emoji: "😊", label: "Good" },
    { value: 5, emoji: "😄", label: "Excellent" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ startTime, endTime, score, mood, note });
  };

  return (
    <div className="max-w-4xl mx-auto slide-fade-in">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-5xl font-black mb-3">
          <span className="neon-text">Log Sleep</span>
        </h1>
        <p className="text-gray-400 text-lg">Fill in your sleep data. It will be encrypted and stored on-chain.</p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="neon-card p-8 space-y-8"
      >
        {/* Time pickers */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold mb-3 text-gray-300">
              Sleep Start
            </label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="neon-input"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-3 text-gray-300">
              Wake Up
            </label>
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="neon-input"
              required
            />
          </div>
        </div>

        {/* Sleep score slider */}
        <div>
          <label className="block text-sm font-semibold mb-3 text-gray-300 flex items-center justify-between">
            <span>Sleep Quality Score</span>
            <span className="text-3xl font-bold neon-text">{score}</span>
          </label>
          <input
            type="range"
            min="1"
            max="100"
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="w-full h-3 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #ff006e ${score}%, rgba(255,255,255,0.1) ${score}%)`,
            }}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>Low</span>
            <span>Avg</span>
            <span>High</span>
          </div>
        </div>

        {/* Mood selection */}
        <div>
          <label className="block text-sm font-semibold mb-4 text-gray-300">
            Mood on Wakeup
          </label>
          <div className="grid grid-cols-5 gap-3">
            {moods.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMood(m.value)}
                className={`neon-card p-4 text-center transition-all ${
                  mood === m.value
                    ? "ring-2 ring-pink-500 scale-105"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                <div className="text-4xl mb-2">{m.emoji}</div>
                <div className="text-xs text-gray-400">{m.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-semibold mb-3 text-gray-300">
            Notes (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Dreams, environment or any thoughts..."
            rows={4}
            className="neon-input resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="neon-btn flex-1 relative z-10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="relative z-10">
              {isSubmitting ? "Encrypting & Submitting..." : "Submit Record"}
            </span>
          </button>
          <button
            type="button"
            className="px-8 py-3 rounded-xl border-2 border-gray-600 hover:border-gray-400 transition-colors font-semibold"
          >
            Cancel
          </button>
        </div>
      </motion.form>

      {/* Privacy note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 p-4 rounded-xl bg-purple-900/20 border border-purple-500/30"
      >
        <div className="flex items-start gap-3">
          <div className="text-2xl">🔒</div>
          <div className="flex-1 text-sm text-gray-400">
            <p className="font-semibold text-purple-300 mb-1">End‑to‑End Encryption</p>
            <p>
              All sensitive fields (score, mood, duration) are encrypted with FHEVM and stored on-chain.
              Only you can decrypt them; the chain stores ciphertext and hashes for privacy.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

