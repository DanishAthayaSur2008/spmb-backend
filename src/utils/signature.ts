// src/utils/signature.ts
import crypto from "crypto";

const ALGO = "sha256";

/**
 * HMAC sign a message (returns hex)
 */
export function signMessage(secret: string, message: string) {
  return crypto.createHmac(ALGO, secret).update(message).digest("hex");
}

/**
 * Build canonical message to sign for file id + expiry
 * Keep deterministic: `${id}:${expiry}`
 */
export function buildMessageForFile(id: number, expiresAt: number) {
  return `${id}:${expiresAt}`;
}

/**
 * Verify signature (timing-safe)
 */
export function verifySignature(secret: string, message: string, sig: string) {
  const expected = signMessage(secret, message);
  // timing-safe compare
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}
