export type FhevmWindowType = Window & {
  relayerSDK: any & { __initialized__?: boolean; SepoliaConfig?: any; createInstance?: any; initSDK?: any };
};

export const isFhevmWindowType = (w: any, trace?: (msg: string) => void): w is FhevmWindowType => {
  const ok = typeof w !== "undefined" && typeof w.relayerSDK !== "undefined";
  if (!ok && trace) trace("window.relayerSDK missing");
  return ok;
};

export class RelayerSDKLoader {
  private trace?: (msg: string) => void;
  constructor(options?: { trace?: (msg: string) => void }) {
    this.trace = options?.trace;
  }
  async load() {
    if (typeof window === "undefined") return;
    if (isFhevmWindowType(window)) return;
    const script = document.createElement("script");
    // Prefer CDN UMD build for v0.3.0-5; fallback to local copy if available
    script.src = "https://cdn.zama.org/relayer-sdk-js/0.3.0-5/relayer-sdk-js.umd.cjs";
    script.async = true;
    document.head.appendChild(script);
    await new Promise((resolve) => {
      script.onload = resolve;
      script.onerror = resolve;
    });
    if (!isFhevmWindowType(window) && this.trace) {
      this.trace("CDN load failed, trying local UMD fallback");
    }
    if (!isFhevmWindowType(window)) {
      const localScript = document.createElement("script");
      localScript.src = "/relayer-sdk-js.umd.cjs";
      localScript.async = true;
      document.head.appendChild(localScript);
      await new Promise((resolve) => {
        localScript.onload = resolve;
        localScript.onerror = resolve;
      });
    }
    if (!isFhevmWindowType(window) && this.trace) {
      this.trace("Relayer SDK not available");
    }
  }
}



