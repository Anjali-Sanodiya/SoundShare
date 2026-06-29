"use client";

import { useCallback } from "react";
import { readContract, sendTransaction, toScValString, toScValI128, toScValU64, toScValU32, toScValAddress } from "@/lib/stellar";
import { useWallet } from "./wallet";
import { useTransactionStore } from "@/store";
import type { Artist, Track } from "@/types";

const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

export function useContract() {
  const { address, signTransaction } = useWallet();
  const { addTransaction, updateTransaction } = useTransactionStore();

  const getContractId = useCallback(() => {
    if (!CONTRACT_ADDRESS) {
      throw new Error(
        "Contract address not set. Set NEXT_PUBLIC_CONTRACT_ADDRESS in .env"
      );
    }
    return CONTRACT_ADDRESS;
  }, []);

  const registerArtist = useCallback(
    async (name: string) => {
      if (!address) throw new Error("Wallet not connected");
      const contractId = getContractId();
      const args = [toScValAddress(address), toScValString(name)];
      const tx = await sendTransaction(
        contractId,
        "register_artist",
        args,
        signTransaction,
        address
      );
      addTransaction({
        hash: tx.hash,
        status: "pending",
        method: "register_artist",
        params: { name },
        timestamp: Date.now(),
      });

      // Poll for completion
      const { getTransactionStatus } = await import("@/lib/stellar");
      const poll = setInterval(async () => {
        const status = await getTransactionStatus(tx.hash);
        if (status.status === "success") {
          updateTransaction(tx.hash, { status: "success" });
          clearInterval(poll);
        } else if (status.status === "failed") {
          updateTransaction(tx.hash, { status: "failed" });
          clearInterval(poll);
        }
      }, 2000);

      return tx.hash;
    },
    [address, signTransaction, getContractId, addTransaction, updateTransaction]
  );

  const registerTrack = useCallback(
    async (
      title: string,
      totalShares: bigint,
      sharePrice: bigint,
      revenueSplitBps: number
    ) => {
      if (!address) throw new Error("Wallet not connected");
      const contractId = getContractId();
      const args = [
        toScValAddress(address),
        toScValString(title),
        toScValI128(totalShares),
        toScValI128(sharePrice),
        toScValU32(revenueSplitBps),
      ];
      const tx = await sendTransaction(
        contractId,
        "register_track",
        args,
        signTransaction,
        address
      );
      addTransaction({
        hash: tx.hash,
        status: "pending",
        method: "register_track",
        params: { title, totalShares, sharePrice, revenueSplitBps },
        timestamp: Date.now(),
      });

      const { getTransactionStatus } = await import("@/lib/stellar");
      const poll = setInterval(async () => {
        const status = await getTransactionStatus(tx.hash);
        if (status.status === "success") {
          updateTransaction(tx.hash, { status: "success" });
          clearInterval(poll);
        } else if (status.status === "failed") {
          updateTransaction(tx.hash, { status: "failed" });
          clearInterval(poll);
        }
      }, 2000);

      return tx.hash;
    },
    [address, signTransaction, getContractId, addTransaction, updateTransaction]
  );

  const buyShares = useCallback(
    async (trackId: bigint, shares: bigint) => {
      if (!address) throw new Error("Wallet not connected");
      const contractId = getContractId();
      const args = [
        toScValAddress(address),
        toScValU64(trackId),
        toScValI128(shares),
      ];
      const tx = await sendTransaction(
        contractId,
        "buy_shares",
        args,
        signTransaction,
        address
      );
      addTransaction({
        hash: tx.hash,
        status: "pending",
        method: "buy_shares",
        params: { trackId, shares },
        timestamp: Date.now(),
      });

      const { getTransactionStatus } = await import("@/lib/stellar");
      const poll = setInterval(async () => {
        const status = await getTransactionStatus(tx.hash);
        if (status.status === "success") {
          updateTransaction(tx.hash, { status: "success" });
          clearInterval(poll);
        } else if (status.status === "failed") {
          updateTransaction(tx.hash, { status: "failed" });
          clearInterval(poll);
        }
      }, 2000);

      return tx.hash;
    },
    [address, signTransaction, getContractId, addTransaction, updateTransaction]
  );

  const distributeRevenue = useCallback(
    async (trackId: bigint, amount: bigint) => {
      if (!address) throw new Error("Wallet not connected");
      const contractId = getContractId();
      const args = [
        toScValAddress(address),
        toScValU64(trackId),
        toScValI128(amount),
      ];
      const tx = await sendTransaction(
        contractId,
        "distribute_revenue",
        args,
        signTransaction,
        address
      );
      addTransaction({
        hash: tx.hash,
        status: "pending",
        method: "distribute_revenue",
        params: { trackId, amount },
        timestamp: Date.now(),
      });

      const { getTransactionStatus } = await import("@/lib/stellar");
      const poll = setInterval(async () => {
        const status = await getTransactionStatus(tx.hash);
        if (status.status === "success") {
          updateTransaction(tx.hash, { status: "success" });
          clearInterval(poll);
        } else if (status.status === "failed") {
          updateTransaction(tx.hash, { status: "failed" });
          clearInterval(poll);
        }
      }, 2000);

      return tx.hash;
    },
    [address, signTransaction, getContractId, addTransaction, updateTransaction]
  );

  const getArtist = useCallback(
    async (artistAddress: string): Promise<Artist> => {
      const contractId = getContractId();
      return readContract<Artist>(contractId, "get_artist", [
        toScValAddress(artistAddress),
      ]);
    },
    [getContractId]
  );

  const getTrack = useCallback(
    async (trackId: bigint): Promise<Track> => {
      const contractId = getContractId();
      return readContract<Track>(contractId, "get_track", [
        toScValU64(trackId),
      ]);
    },
    [getContractId]
  );

  const getInvestorShares = useCallback(
    async (trackId: bigint, investorAddress: string): Promise<bigint> => {
      const contractId = getContractId();
      return readContract<bigint>(contractId, "get_investor_shares", [
        toScValU64(trackId),
        toScValAddress(investorAddress),
      ]);
    },
    [getContractId]
  );

  const getArtistTracks = useCallback(
    async (artistAddress: string): Promise<bigint[]> => {
      const contractId = getContractId();
      return readContract<bigint[]>(contractId, "get_artist_tracks", [
        toScValAddress(artistAddress),
      ]);
    },
    [getContractId]
  );

  const getTrackCount = useCallback(async (): Promise<bigint> => {
    const contractId = getContractId();
    return readContract<bigint>(contractId, "get_track_count", []);
  }, [getContractId]);

  return {
    registerArtist,
    registerTrack,
    buyShares,
    distributeRevenue,
    getArtist,
    getTrack,
    getInvestorShares,
    getArtistTracks,
    getTrackCount,
  };
}
