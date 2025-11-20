"use client";

import { useState, useCallback, useEffect } from "react";
import { ethers } from "ethers";
import { motion } from "framer-motion";
import { useFhevm } from "@/fhevm/useFhevm";
import { DreamPulseABI } from "@/abi/DreamPulseABI";
import { DreamPulseAddresses } from "@/abi/DreamPulseAddresses";
import { DreamAuraABI } from "@/abi/DreamAuraABI";
import { DreamAuraAddresses } from "@/abi/DreamAuraAddresses";

import AuroraNavbar from "./AuroraNavbar";
import PulseDashboard from "./PulseDashboard";
import PulseRecordSleep from "./PulseRecordSleep";
import PulseInsights from "./PulseInsights";
import PulseEmblems from "./PulseEmblems";
import PulseRecords from "./PulseRecords";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function DreamPulseMain() {
  const [currentPage, setCurrentPage] = useState("overview");
  const [provider, setProvider] = useState<ethers.BrowserProvider | undefined>();
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | undefined>();
  const [address, setAddress] = useState<string | undefined>();
  const [chainId, setChainId] = useState<number | undefined>();
  const [isConnected, setIsConnected] = useState(false);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    instance: fhevmInstance,
    status: fhevmStatus,
    error: fhevmError,
  } = useFhevm({
    provider: typeof window !== "undefined" ? window.ethereum : undefined,
    chainId,
    initialMockChains: { 31337: "http://localhost:8545" },
    enabled: true,
  });

  const [stats, setStats] = useState({
    avgSleepDuration: 0,
    consecutiveDays: 0,
    latestScore: 0,
    totalRecords: 0,
  });

  const [isMinting, setIsMinting] = useState(false);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setMessage("Please install MetaMask");
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const network = await browserProvider.getNetwork();
      const signer = await browserProvider.getSigner();

      setProvider(browserProvider);
      setSigner(signer);
      setAddress(accounts[0]);
      setChainId(Number(network.chainId));
      setIsConnected(true);
      setMessage("Wallet connected");
    } catch (error: any) {
      setMessage(`Connection failed: ${error.message}`);
    }
  }, []);

  const loadStats = useCallback(async () => {
    if (!signer || !chainId) return;

    const contractInfo = DreamPulseAddresses[chainId.toString() as keyof typeof DreamPulseAddresses];
    if (!contractInfo || !contractInfo.address) return;

    try {
      const contract = new ethers.Contract(
        contractInfo.address,
        DreamPulseABI.abi,
        signer
      );

      const user = await signer.getAddress();
      const count: bigint = await contract.slumberCount(user);
      const total = Number(count);

      // 计算连续天数：仅使用明文字段 timestamp（无需解密）
      let consecutive = 0;
      if (total > 0) {
        const take = Math.min(60, total);
        const days: number[] = [];
        for (let i = total - take; i < total; i++) {
          const r = await contract.getSlumber(user, i);
          const ts = Number(r[5]); // timestamp
          days.push(Math.floor(ts / 86400));
        }
        const uniqSorted = Array.from(new Set(days)).sort((a, b) => b - a);
        if (uniqSorted.length > 0) {
          let expected = uniqSorted[0];
          for (const d of uniqSorted) {
            if (d === expected) {
              consecutive += 1;
              expected -= 1;
            } else if (d < expected) {
              break;
            }
          }
        }
      }

      setStats((s) => ({
        ...s,
        totalRecords: total,
        consecutiveDays: consecutive
      }));
    } catch (error: any) {
      console.error("Load stats error:", error);
    }
  }, [signer, chainId]);

  useEffect(() => {
    if (isConnected) {
      loadStats();
    }
  }, [isConnected, loadStats]);

  const submitRecord = useCallback(
    async (data: {
      startTime: string;
      endTime: string;
      score: number;
      mood: number;
      note: string;
    }) => {
      if (!signer || !fhevmInstance || !chainId) {
        setMessage("Connect your wallet and wait for the FHEVM instance");
        return;
      }

      const contractInfo = DreamPulseAddresses[chainId.toString() as keyof typeof DreamPulseAddresses];
      if (!contractInfo || !contractInfo.address) {
        setMessage("Contract not deployed");
        return;
      }

      setIsSubmitting(true);
      setMessage("Encrypting and submitting to chain...");

      try {
        const start = new Date(data.startTime).getTime() / 1000;
        const end = new Date(data.endTime).getTime() / 1000;
        const duration = Math.floor(end - start);
        const noteHash = ethers.keccak256(ethers.toUtf8Bytes(data.note || ""));

        const userAddress = await signer.getAddress();
        const input = fhevmInstance.createEncryptedInput(
          contractInfo.address as `0x${string}`,
          userAddress as `0x${string}`
        );
        input.add32(duration);
        input.add8(data.score);
        input.add8(data.mood);

        const enc = await input.encrypt();

        const contract = new ethers.Contract(
          contractInfo.address,
          DreamPulseABI.abi,
          signer
        );

        const tx = await contract.logSlumber(
          Math.floor(start),
          Math.floor(end),
          enc.handles[0],
          enc.inputProof,
          enc.handles[1],
          enc.inputProof,
          enc.handles[2],
          enc.inputProof,
          noteHash
        );

        setMessage(`Waiting for transaction confirmation...`);
        await tx.wait();

        setMessage("✅ Sleep record submitted on-chain!");
        await loadStats();
        setCurrentPage("overview");
      } catch (error: any) {
        console.error("Submit error:", error);
        setMessage(`❌ Submit failed: ${error.message}`);
      } finally {
        setIsSubmitting(false);
      }
    },
    [signer, fhevmInstance, chainId, loadStats]
  );

  const mintEmblem = useCallback(
    async (tier: number) => {
      if (!signer || !chainId) return;

      const emblemContract = DreamAuraAddresses[chainId.toString() as keyof typeof DreamAuraAddresses];
      if (!emblemContract || !emblemContract.address) {
        setMessage("Emblem contract not deployed");
        return;
      }

      setIsMinting(true);
      setMessage("Minting emblem...");

      try {
        const contract = new ethers.Contract(
          emblemContract.address,
          DreamAuraABI.abi,
          signer
        );

        const meta = {
          name: `DreamPulse Emblem – ${tier} Days`,
          description: `Sleep streak achieved: ${tier} days`,
          attributes: [{ trait_type: "streak", value: tier }],
          image:
            "data:image/svg+xml;utf8," +
            encodeURIComponent(
              `<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512'><rect width='100%' height='100%' fill='#0d0221'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='48' fill='#ff006e'>${tier} Days</text></svg>`
            ),
        };
        const json = JSON.stringify(meta);
        const base64 =
          typeof window !== "undefined"
            ? btoa(unescape(encodeURIComponent(json)))
            : Buffer.from(json, "utf8").toString("base64");
        const uri = "data:application/json;base64," + base64;
        
        const tx = await contract.mintEmblem(tier, uri);
        setMessage("Waiting for transaction confirmation...");
        await tx.wait();

        setMessage("🎉 Emblem minted!");
      } catch (error: any) {
        console.error("Mint error:", error);
        setMessage(`❌ Mint failed: ${error.message}`);
      } finally {
        setIsMinting(false);
      }
    },
    [signer, chainId]
  );

  return (
    <div className="min-h-screen flex relative">
      {/* Sidebar */}
      <AuroraNavbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isConnected={isConnected}
        address={address}
        onConnect={connectWallet}
      />

      {/* Main content */}
      <main className="flex-1 ml-64 p-12 relative z-10">
        {currentPage === "overview" && (
          <PulseDashboard
            stats={stats}
            onNavigateToRecord={() => setCurrentPage("record")}
          />
        )}

        {currentPage === "records" && (
          <PulseRecords signer={signer} chainId={chainId} fhevmInstance={fhevmInstance} />
        )}

        {currentPage === "record" && (
          <PulseRecordSleep onSubmit={submitRecord} isSubmitting={isSubmitting} />
        )}

        {currentPage === "insights" && (
          <PulseInsights
            fhevmInstance={fhevmInstance}
            signer={signer}
            chainId={chainId}
          />
        )}

        {currentPage === "emblems" && (
          <PulseEmblems
            signer={signer}
            chainId={chainId}
            currentStreak={stats.consecutiveDays}
            onMint={mintEmblem}
            isMinting={isMinting}
          />
        )}
      </main>

      {/* Status message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-8 right-8 neon-card px-6 py-4 shadow-2xl max-w-md z-50"
        >
          <p className="text-sm">{message}</p>
        </motion.div>
      )}

      {/* FHEVM status */}
      {fhevmStatus !== "ready" && isConnected && (
        <div className="fixed bottom-8 left-72 neon-card px-4 py-3 text-xs z-50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            <span>FHEVM: {fhevmStatus}</span>
          </div>
        </div>
      )}
    </div>
  );
}
