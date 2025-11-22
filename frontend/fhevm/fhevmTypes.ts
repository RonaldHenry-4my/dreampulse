export type FhevmInstance = {
  generateKeypair: () => { privateKey: string; publicKey: string };
  userDecrypt: (
    handles: Array<{ handle: string; contractAddress: `0x${string}` }>,
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: readonly `0x${string}`[],
    userAddress: `0x${string}`,
    startTimestamp: number,
    durationDays: number
  ) => Promise<Record<string, number>>;
  createEncryptedInput: (contract: `0x${string}`, user: `0x${string}`) => {
    add32: (v: number) => void;
    add8: (v: number) => void;
    encrypt: () => Promise<{ inputProof: `0x${string}`; handles: `0x${string}`[] }>;
  };
  getPublicKey: () => string;
  getPublicParams: (bits: number) => string;
  createEIP712: (
    userPublicKey: string | `0x${string}`,
    contractAddresses: readonly `0x${string}`[],
    startTimestamp: number,
    durationDays: number
  ) => EIP712Type;
};

export type FhevmInstanceConfig = any;
export type HandleContractPair = { handle: string; contractAddress: `0x${string}` };
export type DecryptedResults = Record<string, number>;
export type UserDecryptResults = DecryptedResults;

export type FhevmDecryptionSignatureType = {
  publicKey: string;
  privateKey: string;
  signature: string;
  startTimestamp: number;
  durationDays: number;
  userAddress: `0x${string}`;
  contractAddresses: `0x${string}`[];
  eip712: EIP712Type;
};

export type EIP712Type = {
  domain: {
    chainId: number;
    name: string;
    verifyingContract: `0x${string}`;
    version: string;
  };
  message: any;
  primaryType: string;
  types: {
    [key: string]: { name: string; type: string }[];
  };
};


