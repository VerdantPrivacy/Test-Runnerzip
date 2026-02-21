import { useCallback, useEffect, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionQuery, useAuthActions } from "../lib/api";

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function useWalletAuth() {
  const { publicKey, signMessage, connected, disconnect: walletDisconnect, connecting } = useWallet();
  const { requestNonce, verifySignature, disconnect: apiDisconnect } = useAuthActions();
  const queryClient = useQueryClient();
  const { data: session, isLoading: sessionLoading } = useQuery(sessionQuery);
  const isAuthenticating = useRef(false);
  const hasTriedAutoAuth = useRef(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const prevConnectedRef = useRef(false);

  const isAuthenticated = session?.authenticated ?? false;

  const authenticate = useCallback(async () => {
    if (!publicKey || !signMessage || isAuthenticating.current) return false;
    isAuthenticating.current = true;
    setAuthError(null);

    try {
      const walletAddress = publicKey.toBase58();
      const { nonce, message } = await requestNonce(walletAddress);
      const messageBytes = new TextEncoder().encode(message);
      const signatureBytes = await signMessage(messageBytes);
      const signature = uint8ArrayToBase64(signatureBytes);
      await verifySignature({ walletAddress, signature, nonce });
      await queryClient.invalidateQueries({ queryKey: ["session"] });
      return true;
    } catch (error: any) {
      console.error("Auth failed:", error);
      if (error?.message?.includes("User rejected")) {
        setAuthError("Sign request was rejected. Click Connect to try again.");
        try { walletDisconnect(); } catch {}
      } else {
        setAuthError("Authentication failed. Please try again.");
      }
      return false;
    } finally {
      isAuthenticating.current = false;
    }
  }, [publicKey, signMessage, requestNonce, verifySignature, queryClient, walletDisconnect]);

  useEffect(() => {
    const justConnected = connected && !prevConnectedRef.current && !connecting;
    prevConnectedRef.current = connected;

    if (!justConnected) return;
    if (isAuthenticated || sessionLoading || isAuthenticating.current) return;
    if (hasTriedAutoAuth.current) return;

    hasTriedAutoAuth.current = true;
    authenticate();
  }, [connected, connecting, isAuthenticated, sessionLoading, authenticate]);

  useEffect(() => {
    if (!connected) {
      hasTriedAutoAuth.current = false;
    }
  }, [connected]);

  useEffect(() => {
    if (!connected && !connecting && isAuthenticated) {
      apiDisconnect().catch(() => {});
    }
  }, [connected, connecting, isAuthenticated, apiDisconnect]);

  const handleConnect = useCallback(async () => {
    if (connected && publicKey && !isAuthenticated) {
      setAuthError(null);
      hasTriedAutoAuth.current = true;
      await authenticate();
    }
  }, [connected, publicKey, isAuthenticated, authenticate]);

  const handleDisconnect = useCallback(async () => {
    try {
      await apiDisconnect();
      walletDisconnect();
      hasTriedAutoAuth.current = false;
      setAuthError(null);
    } catch (error) {
      console.error("Disconnect failed:", error);
    }
  }, [apiDisconnect, walletDisconnect]);

  return {
    isAuthenticated,
    user: session?.user ?? null,
    isLoading: sessionLoading || connecting,
    isAuthenticating: isAuthenticating.current,
    authError,
    disconnect: handleDisconnect,
    connectAndSign: handleConnect,
    walletAddress: publicKey?.toBase58() ?? null,
    connected,
  };
}
