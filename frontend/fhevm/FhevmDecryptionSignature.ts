import { ethers } from "ethers";
import { EIP712Type, FhevmDecryptionSignatureType, FhevmInstance } from "./fhevmTypes";

export interface GenericStringStorage {
  getItem(key: string): string | Promise<string | null> | null;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

function _timestampNow(): number {
  return Math.floor(Date.now() / 1000);
}

class FhevmDecryptionSignatureStorageKey {
  #key: string;

  constructor(
    instance: FhevmInstance,
    contractAddresses: string[],
    userAddress: string,
    publicKey?: string
  ) {
    const sorted = (contractAddresses as `0x${string}`[]).sort();
    const empty = instance.createEIP712(publicKey ?? ethers.ZeroAddress, sorted, 0, 0);
    const hash = ethers.TypedDataEncoder.hash(
      empty.domain,
      { UserDecryptRequestVerification: empty.types.UserDecryptRequestVerification },
      empty.message
    );
    this.#key = `${userAddress}:${hash}`;
  }

  get key() {
    return this.#key;
  }
}

export class FhevmDecryptionSignature {
  #publicKey: string;
  #privateKey: string;
  #signature: string;
  #startTimestamp: number;
  #durationDays: number;
  #userAddress: `0x${string}`;
  #contractAddresses: `0x${string}`[];
  #eip712: EIP712Type;

  private constructor(parameters: FhevmDecryptionSignatureType) {
    this.#publicKey = parameters.publicKey;
    this.#privateKey = parameters.privateKey;
    this.#signature = parameters.signature;
    this.#startTimestamp = parameters.startTimestamp;
    this.#durationDays = parameters.durationDays;
    this.#userAddress = parameters.userAddress;
    this.#contractAddresses = parameters.contractAddresses;
    this.#eip712 = parameters.eip712;
  }

  get privateKey() { return this.#privateKey; }
  get publicKey() { return this.#publicKey; }
  get signature() { return this.#signature; }
  get contractAddresses() { return this.#contractAddresses; }
  get startTimestamp() { return this.#startTimestamp; }
  get durationDays() { return this.#durationDays; }
  get userAddress() { return this.#userAddress; }

  isValid(): boolean {
    return _timestampNow() < this.#startTimestamp + this.#durationDays * 24 * 60 * 60;
  }

  toJSON() {
    return {
      publicKey: this.#publicKey,
      privateKey: this.#privateKey,
      signature: this.#signature,
      startTimestamp: this.#startTimestamp,
      durationDays: this.#durationDays,
      userAddress: this.#userAddress,
      contractAddresses: this.#contractAddresses,
      eip712: this.#eip712
    };
  }

  static fromJSON(json: unknown) {
    const data = typeof json === "string" ? JSON.parse(json) : json;
    return new FhevmDecryptionSignature(data as FhevmDecryptionSignatureType);
  }

  async save(storage: GenericStringStorage, instance: FhevmInstance, withPublicKey: boolean) {
    const key = new FhevmDecryptionSignatureStorageKey(
      instance,
      this.#contractAddresses,
      this.#userAddress,
      withPublicKey ? this.#publicKey : undefined
    ).key;
    await storage.setItem(key, JSON.stringify(this));
  }

  static async load(
    storage: GenericStringStorage,
    instance: FhevmInstance,
    contractAddresses: string[],
    userAddress: string,
    publicKey?: string
  ): Promise<FhevmDecryptionSignature | null> {
    const key = new FhevmDecryptionSignatureStorageKey(
      instance, contractAddresses, userAddress, publicKey
    ).key;
    const value = await storage.getItem(key);
    if (!value) return null;
    try {
      const sig = FhevmDecryptionSignature.fromJSON(value);
      return sig.isValid() ? sig : null;
    } catch {
      return null;
    }
  }

  static async create(
    instance: FhevmInstance,
    contractAddresses: string[],
    publicKey: string,
    privateKey: string,
    signer: ethers.Signer
  ) {
    const userAddress = (await signer.getAddress()) as `0x${string}`;
    const startTimestamp = _timestampNow();
    const durationDays = 365;
    const eip712 = instance.createEIP712(publicKey, contractAddresses as readonly `0x${string}`[], startTimestamp, durationDays);
    const signature = await signer.signTypedData(
      eip712.domain,
      { UserDecryptRequestVerification: eip712.types.UserDecryptRequestVerification },
      eip712.message
    );
    return new FhevmDecryptionSignature({
      publicKey, privateKey, signature, startTimestamp, durationDays,
      userAddress, contractAddresses: contractAddresses as `0x${string}`[], eip712: eip712 as EIP712Type
    });
  }

  static async loadOrSign(
    instance: FhevmInstance,
    contractAddresses: string[],
    signer: ethers.Signer,
    storage: GenericStringStorage,
    keyPair?: { publicKey: string; privateKey: string }
  ): Promise<FhevmDecryptionSignature | null> {
    const userAddress = (await signer.getAddress()) as `0x${string}`;
    const cached = await FhevmDecryptionSignature.load(
      storage, instance, contractAddresses, userAddress, keyPair?.publicKey
    );
    if (cached) return cached;
    const { publicKey, privateKey } = keyPair ?? instance.generateKeypair();
    const sig = await FhevmDecryptionSignature.create(
      instance, contractAddresses, publicKey, privateKey, signer
    );
    await sig.save(storage, instance, Boolean(keyPair?.publicKey));
    return sig;
  }
}



