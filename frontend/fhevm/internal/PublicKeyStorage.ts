const PREFIX = "dreampulse:pub:";

export async function publicKeyStorageGet(aclAddress: string) {
  const raw = typeof window !== "undefined" ? window.localStorage.getItem(PREFIX + aclAddress) : null;
  if (!raw) return { publicKey: "", publicParams: "" };
  try {
    return JSON.parse(raw) as { publicKey: string; publicParams: string };
  } catch {
    return { publicKey: "", publicParams: "" };
  }
}

export async function publicKeyStorageSet(aclAddress: string, publicKey: string, publicParams: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PREFIX + aclAddress, JSON.stringify({ publicKey, publicParams }));
}



