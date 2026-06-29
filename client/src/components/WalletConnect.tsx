"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWallet } from "@/hooks/wallet";
import { truncateAddress, formatBalance } from "@/lib/utils";
import { Wallet, LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function WalletConnect() {
  const {
    address,
    balance,
    isConnecting,
    isConnected,
    connect,
    disconnect,
  } = useWallet();
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setError(null);
    try {
      await connect();
      toast.success("Wallet connected successfully");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      toast.error(msg);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast.info("Wallet disconnected");
  };

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex flex-col items-end">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {formatBalance(balance)} XLM
          </span>
          <span className="text-sm font-medium">
            {truncateAddress(address)}
          </span>
        </div>
        <Badge variant="success" className="hidden sm:inline-flex">
          Connected
        </Badge>
        <Button
          variant="outline"
          size="sm"
          onClick={handleDisconnect}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Disconnect</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span className="text-xs text-red-500 max-w-[200px] truncate hidden sm:block">
          {error}
        </span>
      )}
      <Button onClick={handleConnect} disabled={isConnecting} className="gap-2">
        {isConnecting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Wallet className="h-4 w-4" />
        )}
        {isConnecting ? "Connecting..." : "Connect Wallet"}
      </Button>
    </div>
  );
}
