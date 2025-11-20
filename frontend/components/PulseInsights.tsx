"use client";

import { motion } from "framer-motion";
import { useCallback, useMemo, useState } from "react";
import { ethers } from "ethers";
import { DreamPulseABI } from "@/abi/DreamPulseABI";
import { DreamPulseAddresses } from "@/abi/DreamPulseAddresses";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";

type PulseInsightsProps = {
  fhevmInstance: any;
  signer: ethers.Signer | undefined;
  chainId: number | undefined;
};

export default function PulseInsights({ fhevmInstance, signer, chainId }: PulseInsightsProps) {
  const [records, setRecords] = useState<any[]>([]);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [hasDecrypted, setHasDecrypted] = useState(false);

  const contractInfo = useMemo(() => {
    if (!chainId) return undefined;
    return DreamPulseAddresses[chainId.toString() as keyof typeof DreamPulseAddresses];
  }, [chainId]);

  const decryptData = useCallback(async () => {
    if (!signer || !chainId || !fhevmInstance || !contractInfo?.address || isDecrypting) return;
    setIsDecrypting(true);
    try {
      const contract = new ethers.Contract(contractInfo.address, DreamPulseABI.abi, signer);
      const user = await signer.getAddress();
      const count: bigint = await contract.slumberCount(user);
      const n = Math.min(Number(count), 30);
      if (n === 0) {
        setRecords([]);
        setHasDecrypted(true);
        setIsDecrypting(false);
        return;
      }
      const recs: {
        startTime: number;
        endTime: number;
        scoreHandle: string;
        moodHandle: string;
        durationHandle: string;
        timestamp: number;
      }[] = [];
      for (let i = Number(count) - n; i < Number(count); i++) {
        const r = await contract.getSlumber(user, i);
        recs.push({
          startTime: Number(r[0]),
          endTime: Number(r[1]),
          scoreHandle: r[2] as string,
          moodHandle: r[3] as string,
          timestamp: Number(r[5]),
          durationHandle: r[6] as string,
        });
      }
      const sig = await FhevmDecryptionSignature.loadOrSign(
        fhevmInstance,
        [contractInfo.address],
        signer,
        {
          getItem: (k) => window.localStorage.getItem(k),
          setItem: (k, v) => window.localStorage.setItem(k, v),
          removeItem: (k) => window.localStorage.removeItem(k),
        }
      );
      if (!sig) throw new Error("Signature failed");
      const handles = recs.flatMap((r) => [
        { handle: r.durationHandle, contractAddress: contractInfo.address as `0x${string}` },
        { handle: r.scoreHandle, contractAddress: contractInfo.address as `0x${string}` },
        { handle: r.moodHandle, contractAddress: contractInfo.address as `0x${string}` },
      ]);
      const decrypted = await fhevmInstance.userDecrypt(
        handles,
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );
      const list = recs.map((r) => {
        const duration = Number(decrypted[r.durationHandle] ?? 0);
        const score = Number(decrypted[r.scoreHandle] ?? 0);
        const mood = Number(decrypted[r.moodHandle] ?? 0);
        const date = new Date(r.startTime * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric" });
        return { date, duration, score, mood, timestamp: r.timestamp };
      });
      setRecords(list);
      setHasDecrypted(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDecrypting(false);
    }
  }, [signer, chainId, fhevmInstance, contractInfo, isDecrypting]);

  const avgDuration = records.length > 0
    ? records.reduce((sum, r) => sum + r.duration, 0) / records.length / 3600
    : 0;

  const avgScore = records.length > 0
    ? records.reduce((sum, r) => sum + r.score, 0) / records.length
    : 0;

  const maxDuration = records.length > 0
    ? Math.max(...records.map(r => r.duration)) / 3600
    : 10;

  return (
    <div className="space-y-8 slide-fade-in">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-5xl font-black mb-3">
          <span className="neon-text">Insights</span>
        </h1>
        <p className="text-gray-400 text-lg">
          Decrypt your sleep data and discover hidden patterns and trends.
        </p>
      </motion.div>

      {!hasDecrypted ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="neon-card p-12 text-center space-y-6"
        >
          <div className="text-7xl">🔐</div>
          <h3 className="text-2xl font-bold">Data Encrypted</h3>
          <p className="text-gray-400 max-w-md mx-auto">
            Your sleep data is FHEVM‑encrypted. Grant a signature to decrypt and view it.
          </p>
          <button onClick={decryptData} disabled={isDecrypting} className="neon-btn relative z-10 disabled:opacity-50">
            <span className="relative z-10">{isDecrypting ? "Decrypting..." : "🔓 Decrypt & View"}</span>
          </button>
          {isDecrypting && (
            <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
              <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse"></div>
              <span>Generating key pair and signing...</span>
            </div>
          )}
        </motion.div>
      ) : (
        <>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="grid md:grid-cols-3 gap-6">
            <div className="neon-card p-6">
              <div className="text-gray-400 text-sm mb-2">Avg Sleep Duration</div>
              <div className="text-4xl font-bold neon-text">{avgDuration.toFixed(1)}h</div>
              <div className="text-xs text-gray-500 mt-2">Last 14 days</div>
            </div>
            <div className="neon-card p-6">
              <div className="text-gray-400 text-sm mb-2">Avg Sleep Quality</div>
              <div className="text-4xl font-bold text-cyan-300">{avgScore.toFixed(0)}</div>
              <div className="text-xs text-gray-500 mt-2">Composite score</div>
            </div>
            <div className="neon-card p-6">
              <div className="text-gray-400 text-sm mb-2">Records</div>
              <div className="text-4xl font-bold text-purple-300">{records.length}</div>
              <div className="text-xs text-gray-500 mt-2">Decrypted entries</div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="neon-card p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <span>📊</span>
              <span>Sleep Duration Trend</span>
            </h3>
            <div className="relative h-64">
              <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-500 pr-4">
                {[10, 8, 6, 4, 2, 0].map(h => (<div key={h}>{h}h</div>))}
              </div>
              <div className="ml-12 h-full relative">
                {[0, 20, 40, 60, 80, 100].map(percent => (
                  <div key={percent} className="absolute left-0 right-0 border-t border-gray-800" style={{ bottom: `${percent}%` }} />
                ))}
                <div className="absolute inset-0 flex items-end justify-around gap-1">
                  {records.map((record, i) => {
                    const hours = record.duration / 3600;
                    const height = (hours / maxDuration) * 100;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center group">
                        <div className="w-full rounded-t-lg transition-all duration-300 group-hover:opacity-80 relative"
                          style={{ height: `${height}%`, background: `linear-gradient(to top, #ff006e, #8338ec, #00f5ff)`, minHeight: '8px' }}>
                          <div className="absolute -top-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 px-3 py-2 rounded-lg text-xs whitespace-nowrap pointer-events-none z-10">
                            <div className="font-bold text-cyan-300">{hours.toFixed(1)}h</div>
                            <div className="text-gray-400">Score: {record.score}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="ml-12 mt-4 flex justify-around text-xs text-gray-500">
                {records.map((record, i) => (i % 2 === 0 && <div key={i}>{record.date}</div>))}
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="neon-card p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <span>⭐</span>
              <span>Score Distribution</span>
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Excellent (90–100)', range: [90, 100], color: 'from-green-500 to-emerald-400' },
                { label: 'Good (80–89)', range: [80, 89], color: 'from-cyan-500 to-blue-400' },
                { label: 'Average (70–79)', range: [70, 79], color: 'from-yellow-500 to-orange-400' },
                { label: 'Poor (<70)', range: [0, 69], color: 'from-red-500 to-pink-400' },
              ].map(({ label, range, color }) => {
                const count = records.filter(r => r.score >= range[0] && r.score <= range[1]).length;
                const percent = records.length > 0 ? (count / records.length) * 100 : 0;
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-300">{label}</span>
                      <span className="font-bold text-cyan-300">{count}</span>
                    </div>
                    <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full bg-gradient-to-r ${color} transition-all duration-1000`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="neon-card p-8">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
              <span>💡</span>
              <span>Smart Tips</span>
            </h3>
            <div className="space-y-3 text-gray-300">
              {avgDuration < 7 && (<p>• Your average duration is {avgDuration.toFixed(1)} h. Aim for 7–9 h for better rest.</p>)}
              {avgScore < 80 && (<p>• Quality looks low. Try to avoid screens an hour before bed and keep the room comfy.</p>)}
              {avgDuration >= 7 && avgScore >= 80 && (<p>• Great job! Your sleep quality is solid—keep your routine.</p>)}
              <p>• Go to bed and wake up at consistent times to support your circadian rhythm.</p>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}

