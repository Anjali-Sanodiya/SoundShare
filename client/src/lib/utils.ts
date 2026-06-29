import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function truncateAddress(address: string, chars = 6): string {
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatBalance(balance: string, decimals = 7): string {
  const num = parseFloat(balance);
  if (isNaN(num)) return "0";
  return num.toFixed(decimals);
}

export function explorerUrl(hash: string, type: "tx" | "account" = "tx"): string {
  const base = "https://stellar.expert/explorer/testnet";
  return `${base}/${type}/${hash}`;
}
