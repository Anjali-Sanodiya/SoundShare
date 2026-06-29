"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useContract } from "@/hooks/contract";
import { useWallet } from "@/hooks/wallet";
import { Loader2, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export function BuySharesForm() {
  const [trackId, setTrackId] = useState("");
  const [shares, setShares] = useState("");
  const [loading, setLoading] = useState(false);
  const { buyShares } = useContract();
  const { isConnected } = useWallet();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackId.trim() || !shares.trim()) return;

    setLoading(true);
    try {
      const txHash = await buyShares(BigInt(trackId), BigInt(shares));
      toast.success("Shares purchased! Transaction submitted", {
        description: `Track #${trackId} - ${shares} shares. Tx: ${txHash.slice(0, 16)}...`,
      });
      setShares("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error("Failed to buy shares", { description: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Buy Shares
        </CardTitle>
        <CardDescription>
          Invest in a track by purchasing shares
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
                Shares
              </label>
              <Input
                type="number"
                placeholder="100"
                value={shares}
                onChange={(e) => setShares(e.target.value)}
                disabled={loading || !isConnected}
                required
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={loading || !isConnected || !trackId.trim() || !shares.trim()}
            className="w-full"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Buy Shares"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
