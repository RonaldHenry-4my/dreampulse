import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const deploymentsRoot = join(root, "..", "contracts", "deployments");

function tryRead(file) {
  try { return JSON.parse(readFileSync(file, "utf-8")); } catch { return null; }
}

function generate() {
  const outPulse = {};
  const outAura = {};

  for (const net of ["localhost", "sepolia"]) {
    const base = join(deploymentsRoot, net);
    const pulseFile = join(base, "DreamPulseFHE.json");
    const auraFile = join(base, "DreamAuraSBT.json");
    const pd = tryRead(pulseFile);
    const ad = tryRead(auraFile);
    if (pd?.address) {
      const chainId = net === "localhost" ? 31337 : 11155111;
      outPulse[String(chainId)] = { address: pd.address, chainId, chainName: net };
    }
    if (ad?.address) {
      const chainId = net === "localhost" ? 31337 : 11155111;
      outAura[String(chainId)] = { address: ad.address, chainId, chainName: net };
    }
  }

  const targetPulse = join(root, "abi", "DreamPulseAddresses.ts");
  const targetAura = join(root, "abi", "DreamAuraAddresses.ts");
  writeFileSync(targetPulse, `export const DreamPulseAddresses: Record<string, { address: \`0x\${string}\`; chainId: number; chainName: string }> = ${JSON.stringify(outPulse, null, 2)};\n`);
  writeFileSync(targetAura, `export const DreamAuraAddresses: Record<string, { address: \`0x\${string}\`; chainId: number; chainName: string }> = ${JSON.stringify(outAura, null, 2)};\n`);
  console.log("Generated DreamPulse & DreamAura addresses.");
}

generate();



