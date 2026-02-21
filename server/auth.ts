import type { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import nacl from "tweetnacl";
import bs58 from "bs58";
import crypto from "crypto";

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = Buffer.from(base64, "base64");
  return new Uint8Array(binary);
}

declare module "express-session" {
  interface SessionData {
    userId?: number;
    walletAddress?: string;
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Wallet not connected" });
  }

  const user = await storage.getUserByWallet(req.session.walletAddress!);
  if (!user) {
    return res.status(401).json({ message: "User not found" });
  }

  (req as any).user = user;
  next();
}

export function createAuthMessage(nonce: string, walletAddress: string): string {
  return `Sign this message to authenticate with Stratify.\n\nWallet: ${walletAddress}\nNonce: ${nonce}\n\nThis request will not trigger a blockchain transaction or cost any gas fees.`;
}

export async function getNonce(walletAddress: string): Promise<{ nonce: string; message: string }> {
  let user = await storage.getUserByWallet(walletAddress);
  const nonce = crypto.randomBytes(32).toString("hex");

  if (!user) {
    user = await storage.createUser(walletAddress);
  }

  await storage.updateUserNonce(user.id, nonce);
  const message = createAuthMessage(nonce, walletAddress);
  return { nonce, message };
}

export async function verifySignature(
  walletAddress: string,
  signature: string,
  nonce: string
): Promise<{ verified: boolean; reason?: string }> {
  try {
    const user = await storage.getUserByWallet(walletAddress);
    if (!user) {
      console.warn(`[Auth] Verify failed: user not found for ${walletAddress}`);
      return { verified: false, reason: "User not found" };
    }
    if (user.nonce !== nonce) {
      console.warn(`[Auth] Verify failed: nonce mismatch. Expected: ${user.nonce?.slice(0, 8)}... Got: ${nonce?.slice(0, 8)}...`);
      return { verified: false, reason: "Nonce mismatch - please try again" };
    }

    const message = createAuthMessage(nonce, walletAddress);
    const messageBytes = new TextEncoder().encode(message);
    const signatureBytes = base64ToUint8Array(signature);
    const publicKeyBytes = bs58.decode(walletAddress);

    console.log(`[Auth] Verifying: sig=${signatureBytes.length}B, msg=${messageBytes.length}B, pubkey=${publicKeyBytes.length}B`);

    const verified = nacl.sign.detached.verify(messageBytes, signatureBytes, publicKeyBytes);

    if (verified) {
      await storage.updateUserNonce(user.id, crypto.randomBytes(32).toString("hex"));
      await storage.updateUserLastLogin(user.id);
      console.log(`[Auth] Signature verified for ${walletAddress.slice(0, 8)}...`);
    } else {
      console.warn(`[Auth] Crypto verify failed for ${walletAddress.slice(0, 8)}...`);
    }

    return { verified, reason: verified ? undefined : "Signature verification failed" };
  } catch (err: any) {
    console.error(`[Auth] Verify error:`, err.message);
    return { verified: false, reason: err.message };
  }
}
