"use client";

import { useCallback, useEffect, useRef } from "react";
import { StellarWalletsKit, Networks } from "@creit.tech/stellar-wallets-kit";
import { FreighterModule, FREIGHTER_ID } from "@creit.tech/stellar-wallets-kit/modules/freighter";
import { useWalletStore } from "@/store";
import { getServer } from "@/lib/stellar";

let initialized = false;

function ensureKit() {
  if (!initialized) {
    StellarWalletsKit.init({
      modules: [new FreighterModule()],
      selectedWalletId: FREIGHTER_ID,
      network: Networks.TESTNET,
    });
    initialized = true;
  }
}

export function useWallet() {
  const {
    address,
    network,
    balance,
    isConnecting,
    isConnected,
    setAddress,
    setNetwork,
    setBalance,
    setConnecting,
    setConnected,
    disconnect,
  } = useWalletStore();

  const mountedRef = useRef(false);

  const fetchBalance = useCallback(async (addr: string) => {
    try {
      const server = getServer();
      const accountEntry = await server.getAccountEntry(addr);
      const balance = accountEntry.balance();
      setBalance(balance.toString());
    } catch {
      setBalance("0");
    }
  }, [setBalance]);

  const connect = useCallback(async () => {
    ensureKit();
    setConnecting(true);
    try {
      const result = await StellarWalletsKit.authModal();
      const addr = result.address;
      setAddress(addr);
      setConnected(true);
      setNetwork("testnet");
      await fetchBalance(addr);
      return addr;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("closed the modal") ||
        msg.includes("user closed")
      ) {
        throw new Error("Wallet connection cancelled.");
      }
      if (msg.includes("not found") || msg.includes("no wallet")) {
        throw new Error(
          "Wallet not found. Please install Freighter or another Stellar wallet."
        );
      }
      throw err;
    } finally {
      setConnecting(false);
    }
  }, [setConnecting, setAddress, setConnected, setNetwork, fetchBalance]);

  const disconnectWallet = useCallback(() => {
    StellarWalletsKit.disconnect();
    disconnect();
  }, [disconnect]);

  const signTransaction = useCallback(
    async (xdr: string): Promise<string> => {
      ensureKit();
      const { signedTxXdr } = await StellarWalletsKit.signTransaction(xdr, {
        networkPassphrase: "Test SDF Network ; September 2015",
      });
      if (!signedTxXdr) {
        throw new Error("No signed transaction returned from wallet.");
      }
      return signedTxXdr;
    },
    []
  );

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;

    const tryRestore = async () => {
      try {
        ensureKit();
        const { address: addr } = await StellarWalletsKit.getAddress();
        if (addr) {
          setAddress(addr);
          setConnected(true);
          await fetchBalance(addr);
        }
      } catch {
        // Not connected previously
      }
    };

    tryRestore();
  }, [setAddress, setConnected, fetchBalance]);

  return {
    address,
    network,
    balance,
    isConnecting,
    isConnected,
    connect,
    disconnect: disconnectWallet,
    signTransaction,
    fetchBalance,
  };
}
