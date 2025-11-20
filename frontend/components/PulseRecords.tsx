"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import { DreamPulseABI } from "@/abi/DreamPulseABI";
import { DreamPulseAddresses } from "@/abi/DreamPulseAddresses";
import PulseRecordModal from "./PulseRecordModal";

type PulseRecordsProps = {
  signer: ethers.Signer | undefined;
  chainId: number | undefined;
  fhevmInstance: any;
};

type Row = {
  index: number;
  startTime: number;
  endTime: number;
  timestamp: number;
  scoreHandle: string;
  moodHandle: string;
  durationHandle: string;
};

export default function PulseRecords({ signer, chainId, fhevmInstance }: PulseRecordsProps) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [selected, setSelected] = useState<Row | null>(null);

  const contractInfo = useMemo(() => {
    if (!chainId) return undefined;
    return DreamPulseAddresses[chainId.toString() as keyof typeof DreamPulseAddresses];
  }, [chainId]);

  const load = useCallback(async () => {
    if (!signer || !chainId || !contractInfo?.address) return;
    setLoading(true);
    setError(undefined);
    try {
      const c = new ethers.Contract(contractInfo.address, DreamPulseABI.abi, signer);
      const user = await signer.getAddress();
      const count: bigint = await c.slumberCount(user);
      const total = Number(count);
      const take = Math.min(50, total);
      const list: Row[] = [];
      for (let i = total - take; i < total; i++) {
        const r = await c.getSlumber(user, i);
        list.push({
          index: i,
          startTime: Number(r[0]),
          endTime: Number(r[1]),
          scoreHandle: r[2] as string,
          moodHandle: r[3] as string,
          timestamp: Number(r[5]),
          durationHandle: r[6] as string,
        });
      }
      list.sort((a, b) => b.timestamp - a.timestamp);
      setRows(list);
    } catch (e: any) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  }, [signer, chainId, contractInfo]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="slide-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-black"><span className="neon-text">My Sleep Records</span></h1>
        <button onClick={load} disabled={loading} className="neon-btn disabled:opacity-50">
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <div className="mb-4 text-sm text-red-400">{error}</div>}

      <div className="neon-card overflow-hidden">
        <div className="grid grid-cols-6 gap-0 text-sm bg-gray-900/30 px-4 py-3">
          <div className="col-span-1 text-gray-400">Index</div>
          <div className="col-span-2 text-gray-400">Start</div>
          <div className="col-span-2 text-gray-400">End</div>
          <div className="col-span-1 text-right text-gray-400">Action</div>
        </div>

        {rows.length === 0 && !loading && (
          <div className="px-4 py-10 text-center text-gray-500">No records yet. Go to “Log Sleep” to add one.</div>
        )}

        <div className="divide-y divide-gray-800">
          {rows.map(r => (
            <div key={r.index} className="grid grid-cols-6 gap-0 px-4 py-3 items-center hover:bg-white/5">
              <div className="col-span-1 font-mono text-gray-300">#{r.index}</div>
              <div className="col-span-2">{new Date(r.startTime * 1000).toLocaleString()}</div>
              <div className="col-span-2">{new Date(r.endTime * 1000).toLocaleString()}</div>
              <div className="col-span-1 text-right">
                <button className="px-3 py-1 rounded-lg border border-gray-700 hover:border-gray-500 text-sm"
                        onClick={() => setSelected(r)}>
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <PulseRecordModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        signer={signer}
        chainId={chainId}
        fhevmInstance={fhevmInstance}
        record={selected}
      />
    </div>
  );
}


