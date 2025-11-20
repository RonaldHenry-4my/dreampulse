"use client";

import { useCallback, useState } from "react";
import { ethers } from "ethers";
import { DreamPulseABI } from "@/abi/DreamPulseABI";
import { DreamPulseAddresses } from "@/abi/DreamPulseAddresses";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";

type PulseRecordModalProps = {
  open: boolean;
  onClose: () => void;
  signer: ethers.Signer | undefined;
  chainId: number | undefined;
  fhevmInstance: any;
  record: {
    index: number;
    startTime: number;
    endTime: number;
    scoreHandle: string;
    moodHandle: string;
    durationHandle: string;
    timestamp: number;
  } | null;
};

export default function PulseRecordModal({ open, onClose, signer, chainId, fhevmInstance, record }: PulseRecordModalProps) {
  const [decoding, setDecoding] = useState(false);
  const [decoded, setDecoded] = useState<{ duration?: number; score?: number; mood?: number } | null>(null);
  const [error, setError] = useState<string | undefined>();

  const decrypt = useCallback(async () => {
    if (!record || !signer || !chainId || !fhevmInstance) return;
    setDecoding(true);
    setError(undefined);
    try {
      const info = DreamPulseAddresses[chainId.toString() as keyof typeof DreamPulseAddresses];
      if (!info?.address) throw new Error("合约地址缺失");
      // 强制生成新的密钥对并进行 EIP-712 签名，确保每次都会弹出签名请求
      const keyPair = fhevmInstance.generateKeypair();
      const sig = await FhevmDecryptionSignature.loadOrSign(
        fhevmInstance,
        [info.address],
        signer,
        {
          getItem: (k) => window.localStorage.getItem(k),
          setItem: (k, v) => window.localStorage.setItem(k, v),
          removeItem: (k) => window.localStorage.removeItem(k),
        },
        keyPair
      );
      if (!sig) throw new Error("签名失败");
      const handles = [
        { handle: record.durationHandle, contractAddress: info.address as `0x${string}` },
        { handle: record.scoreHandle, contractAddress: info.address as `0x${string}` },
        { handle: record.moodHandle, contractAddress: info.address as `0x${string}` },
      ];
      const result = await fhevmInstance.userDecrypt(
        handles,
        sig.privateKey, sig.publicKey, sig.signature,
        sig.contractAddresses, sig.userAddress, sig.startTimestamp, sig.durationDays
      );
      setDecoded({
        duration: Number(result[record.durationHandle] ?? 0),
        score: Number(result[record.scoreHandle] ?? 0),
        mood: Number(result[record.moodHandle] ?? 0),
      });
    } catch (e: any) {
      setError(e?.message || String(e));
    } finally {
      setDecoding(false);
    }
  }, [record, signer, chainId, fhevmInstance]);

  if (!open || !record) return null;
  const start = new Date(record.startTime * 1000).toLocaleString();
  const end = new Date(record.endTime * 1000).toLocaleString();

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6">
      <div className="neon-card max-w-xl w-full p-6 relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-white">✕</button>
        <h3 className="text-2xl font-bold mb-4 neon-text">Sleep Record Details</h3>
        <div className="space-y-2 text-sm text-gray-300">
          <div><span className="text-gray-500">Start:</span> {start}</div>
          <div><span className="text-gray-500">End:</span> {end}</div>
          <div><span className="text-gray-500">On-chain Time:</span> {new Date(record.timestamp * 1000).toLocaleString()}</div>
        </div>
        <div className="mt-6">
          {!decoded ? (
            <button onClick={decrypt} disabled={decoding} className="neon-btn disabled:opacity-50">
              {decoding ? "Decrypting..." : "🔐 Decrypt & Sign (FHEVM)"}
            </button>
          ) : (
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="neon-card p-4">
                <div className="text-xs text-gray-400 mb-1">Duration</div>
                <div className="text-xl font-bold">{Math.round((decoded.duration ?? 0)/60)} m</div>
              </div>
              <div className="neon-card p-4">
                <div className="text-xs text-gray-400 mb-1">Score</div>
                <div className="text-xl font-bold text-cyan-300">{decoded.score}</div>
              </div>
              <div className="neon-card p-4">
                <div className="text-xs text-gray-400 mb-1">Mood</div>
                <div className="text-xl font-bold text-purple-300">{decoded.mood}</div>
              </div>
            </div>
          )}
          {error && <div className="mt-3 text-sm text-red-400">{error}</div>}
        </div>
      </div>
    </div>
  );
}


