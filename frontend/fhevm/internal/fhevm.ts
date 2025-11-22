import { isAddress, Eip1193Provider, JsonRpcProvider } from "ethers";
import type { FhevmInstance, FhevmInstanceConfig } from "../fhevmTypes";
import { RelayerSDKLoader, isFhevmWindowType, FhevmWindowType } from "./RelayerSDKLoader";
import { publicKeyStorageGet, publicKeyStorageSet } from "./PublicKeyStorage";

export class FhevmReactError extends Error {
  code: string;
  constructor(code: string, message?: string, options?: ErrorOptions) {
    super(message, options);
    this.code = code;
    this.name = "FhevmReactError";
  }
}

export class FhevmAbortError extends Error {
  constructor(message = "FHEVM operation was cancelled") {
    super(message);
    this.name = "FhevmAbortError";
  }
}

type FhevmRelayerStatusType =
  | "sdk-loading"
  | "sdk-loaded"
  | "sdk-initializing"
  | "sdk-initialized"
  | "creating";

const isFhevmInitialized = (): boolean => {
  if (!isFhevmWindowType(window, console.log)) return false;
  return (window as unknown as FhevmWindowType).relayerSDK.__initialized__ === true;
};

const fhevmLoadSDK = () => {
  const loader = new RelayerSDKLoader({ trace: console.log });
  return loader.load();
};

const fhevmInitSDK = async () => {
  if (!isFhevmWindowType(window, console.log)) throw new Error("window.relayerSDK is not available");
  const result = await (window as unknown as FhevmWindowType).relayerSDK.initSDK();
  (window as unknown as FhevmWindowType).relayerSDK.__initialized__ = result;
  if (!result) throw new Error("window.relayerSDK.initSDK failed.");
  return true;
};

async function getChainId(providerOrUrl: Eip1193Provider | string): Promise<number> {
  if (typeof providerOrUrl === "string") {
    const provider = new JsonRpcProvider(providerOrUrl);
    return Number((await provider.getNetwork()).chainId);
  }
  const chainId = await providerOrUrl.request({ method: "eth_chainId" });
  return Number.parseInt(chainId as string, 16);
}

async function getWeb3Client(rpcUrl: string) {
  const rpc = new JsonRpcProvider(rpcUrl);
  try {
    const version = await rpc.send("web3_clientVersion", []);
    return version;
  } finally {
    rpc.destroy();
  }
}

async function getFHEVMRelayerMetadata(rpcUrl: string) {
  const rpc = new JsonRpcProvider(rpcUrl);
  try {
    const version = await rpc.send("fhevm_relayer_metadata", []);
    return version as { ACLAddress: `0x${string}`; InputVerifierAddress: `0x${string}`; KMSVerifierAddress: `0x${string}`; };
  } finally {
    rpc.destroy();
  }
}

type MockResolveResult = { isMock: true; chainId: number; rpcUrl: string };
type GenericResolveResult = { isMock: false; chainId: number; rpcUrl?: string };
type ResolveResult = MockResolveResult | GenericResolveResult;

async function resolve(providerOrUrl: Eip1193Provider | string, mockChains?: Record<number, string>): Promise<ResolveResult> {
  const chainId = await getChainId(providerOrUrl);
  let rpcUrl = typeof providerOrUrl === "string" ? providerOrUrl : undefined;
  const _mockChains: Record<number, string> = { 31337: "http://localhost:8545", ...(mockChains ?? {}) };
  if (Object.hasOwn(_mockChains, chainId)) {
    if (!rpcUrl) rpcUrl = _mockChains[chainId];
    return { isMock: true, chainId, rpcUrl: rpcUrl! };
  }
  return { isMock: false, chainId, rpcUrl };
}

async function tryFetchFHEVMHardhatNodeRelayerMetadata(rpcUrl: string): Promise<
  | {
      ACLAddress: `0x${string}`;
      InputVerifierAddress: `0x${string}`;
      KMSVerifierAddress: `0x${string}`;
    }
  | undefined
> {
  try {
    const version = await getWeb3Client(rpcUrl);
    if (typeof version !== "string" || !version.toLowerCase().includes("hardhat")) {
      return undefined;
    }
  } catch {
    return undefined;
  }
  try {
    const metadata = await getFHEVMRelayerMetadata(rpcUrl);
    if (
      metadata &&
      typeof metadata === "object" &&
      "ACLAddress" in metadata &&
      typeof (metadata as any).ACLAddress === "string" &&
      (metadata as any).ACLAddress.startsWith("0x") &&
      "InputVerifierAddress" in metadata &&
      typeof (metadata as any).InputVerifierAddress === "string" &&
      (metadata as any).InputVerifierAddress.startsWith("0x") &&
      "KMSVerifierAddress" in metadata &&
      typeof (metadata as any).KMSVerifierAddress === "string" &&
      (metadata as any).KMSVerifierAddress.startsWith("0x")
    ) {
      return metadata as any;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export const createFhevmInstance = async (parameters: {
  provider: Eip1193Provider | string;
  mockChains?: Record<number, string>;
  signal: AbortSignal;
  onStatusChange?: (status: FhevmRelayerStatusType) => void;
}): Promise<FhevmInstance> => {
  const { provider: providerOrUrl, mockChains, signal, onStatusChange } = parameters;
  const notify = (status: FhevmRelayerStatusType) => { if (onStatusChange) onStatusChange(status); };
  const throwIfAborted = () => { if (signal.aborted) throw new FhevmAbortError(); };

  const { isMock, rpcUrl } = await resolve(providerOrUrl, mockChains);

  if (isMock) {
    const metadata = await tryFetchFHEVMHardhatNodeRelayerMetadata(rpcUrl!);
    if (metadata) {
      notify("creating");
      const fhevmMock = await import("./mock/fhevmMock");
      const instance = await fhevmMock.fhevmMockCreateInstance({
        rpcUrl: rpcUrl!,
        chainId: 31337,
        metadata
      });
      throwIfAborted();
      return instance;
    }
    throw new FhevmReactError(
      "FHEVM_RELAYER_METADATA_ERROR",
      "Local 31337 node did not expose FHEVM Relayer metadata. Please start a Hardhat node with @fhevm/hardhat-plugin."
    );
  }

  throwIfAborted();
  if (!isFhevmWindowType(window, console.log)) {
    notify("sdk-loading");
    await fhevmLoadSDK();
    throwIfAborted();
    notify("sdk-loaded");
  }

  if (!isFhevmInitialized()) {
    notify("sdk-initializing");
    await fhevmInitSDK();
    throwIfAborted();
    notify("sdk-initialized");
  }

  const relayerSDK = (window as unknown as FhevmWindowType).relayerSDK;
  const aclAddress = relayerSDK.ZamaEthereumConfig.aclContractAddress;
  if (!(typeof aclAddress === "string" && isAddress(aclAddress))) throw new Error(`Invalid ACL address: ${aclAddress}`);

  const pub = await publicKeyStorageGet(aclAddress);
  throwIfAborted();

  const config: FhevmInstanceConfig = {
    ...relayerSDK.ZamaEthereumConfig,
    network: providerOrUrl,
    publicKey: pub.publicKey,
    publicParams: pub.publicParams
  };

  notify("creating");
  const instance = await relayerSDK.createInstance(config);
  await publicKeyStorageSet(aclAddress, instance.getPublicKey(), instance.getPublicParams(2048));
  throwIfAborted();
  return instance;
};


