"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useContract } from "@/hooks/contract";
import { useWallet } from "@/hooks/wallet";
import { Loader2, DollarSign } from "lucide-react";
import { toast } from "sonner";

export function DistributeRevenueForm() {
  const [trackId, setTrackId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const { distributeRevenue } = useContract();
  const { isConnected } = useWallet();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackId.trim() || !amount.trim()) return;

    setLoading(true);
    try {
      const txHash = await distributeRevenue(BigInt(trackId), BigInt(amount));
      toast.success("Revenue distributed! Transaction submitted", {
        description: `Track #${trackId} - ${amount} units. Tx: ${txHash.slice(0, 16)}...`,
      });
      setAmount("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error("Failed to distribute revenue", { description: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Distribute Revenue
        </CardTitle>
        <CardDescription>
          Distribute streaming revenue to artist and investors
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                Track ID
              </label>
              <Input
                type="number"
                placeholder="1"
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                disabled={loading || !isConnected}
                required
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                Amount (units)
              </label>
              <Input
                type="number"
                placeholder="10000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={loading || !isConnected}
                required
              />
            </div>
          </div>
          <p className="text-xs text-zinc-400">
            Amount is in the smallest unit (e.g., stroops for XLM). The contract
            automatically splits according to the track&apos;s revenue split.
          </p>
          <Button
            type="submit"
            disabled={loading || !isConnected || !trackId.trim() || !amount.trim()}
            className="w-full"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Distribute Revenue"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
