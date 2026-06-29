import { create } from "zustand";
import type { Transaction } from "@/types";

interface WalletStore {
  address: string | null;
  network: string;
  balance: string;
  isConnecting: boolean;
  isConnected: boolean;
  setAddress: (address: string | null) => void;
  setNetwork: (network: string) => void;
  setBalance: (balance: string) => void;
  setConnecting: (isConnecting: boolean) => void;
  setConnected: (isConnected: boolean) => void;
  disconnect: () => void;
}

interface TransactionStore {
  transactions: Transaction[];
  addTransaction: (tx: Transaction) => void;
  updateTransaction: (hash: string, updates: Partial<Transaction>) => void;
  clearTransactions: () => void;
}

export const useWalletStore = create<WalletStore>((set) => ({
  address: null,
  network: "testnet",
  balance: "0",
  isConnecting: false,
  isConnected: false,
  setAddress: (address) => set({ address }),
  setNetwork: (network) => set({ network }),
  setBalance: (balance) => set({ balance }),
  setConnecting: (isConnecting) => set({ isConnecting }),
  setConnected: (isConnected) => set({ isConnected }),
  disconnect: () =>
    set({
      address: null,
      balance: "0",
      isConnected: false,
    }),
}));

export const useTransactionStore = create<TransactionStore>((set) => ({
  transactions: [],
  addTransaction: (tx) =>
    set((state) => ({ transactions: [tx, ...state.transactions] })),
  updateTransaction: (hash, updates) =>
    set((state) => ({
      transactions: state.transactions.map((t) =>
        t.hash === hash ? { ...t, ...updates } : t
      ),
    })),
  clearTransactions: () => set({ transactions: [] }),
}));
