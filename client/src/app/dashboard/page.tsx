"use client";

import { useWallet } from "@/hooks/wallet";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, Copy, ExternalLink, RefreshCw, AlertCircle } from "lucide-react";
import { truncateAddress, formatBalance, explorerUrl } from "@/lib/utils";
import { toast } from "sonner";

export default function DashboardPage() {
  const {
    address,
    network,
    balance,
    isConnected,
    isConnecting,
    connect,
    disconnect,
    fetchBalance,
  } = useWallet();

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      toast.success("Address copied to clipboard");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-zinc-500 mt-1">
          Wallet overview and account information
        </p>
      </div>

      {/* Wallet Connection Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Wallet
          </CardTitle>
          <CardDescription>
            Connect your Stellar wallet to interact with SoundShare
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isConnected ? (
            <div className="text-center py-8">
              <Wallet className="h-12 w-12 mx-auto mb-4 text-zinc-300 dark:text-zinc-600" />
              <p className="text-zinc-500 mb-4">
                Connect your wallet to get started
              </p>
              <Button onClick={connect} disabled={isConnecting} size="lg">
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Address</p>
                  <p className="font-mono text-sm">{truncateAddress(address!, 10)}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={copyAddress}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <a
                    href={explorerUrl(address!, "account")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="ghost" size="icon">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
                  <p className="text-xs text-zinc-500 mb-1">Network</p>
                  <Badge variant="secondary">{network}</Badge>
                </div>
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
                  <p className="text-xs text-zinc-500 mb-1">XLM Balance</p>
                  <p className="text-xl font-bold">{formatBalance(balance)}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchBalance(address!)}
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh Balance
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={disconnect}
                >
                  Disconnect
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contract Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Contract Information
          </CardTitle>
          <CardDescription>
            SoundShare smart contract on Stellar Soroban
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
              <p className="text-xs text-zinc-500 mb-1">Contract Address</p>
              <p className="font-mono text-sm break-all">
                {process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || (
                  <span className="text-yellow-500">
                    Not set — add NEXT_PUBLIC_CONTRACT_ADDRESS to .env
                  </span>
                )}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
              <p className="text-xs text-zinc-500 mb-1">Network</p>
              <p className="font-medium">
                {process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE || "Testnet"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
