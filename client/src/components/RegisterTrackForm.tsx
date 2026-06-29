"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useContract } from "@/hooks/contract";
import { useWallet } from "@/hooks/wallet";
import { Loader2, Music } from "lucide-react";
import { toast } from "sonner";

export function RegisterTrackForm() {
  const [title, setTitle] = useState("");
  const [totalShares, setTotalShares] = useState("1000");
  const [sharePrice, setSharePrice] = useState("10");
  const [revenueSplit, setRevenueSplit] = useState("7000");
  const [loading, setLoading] = useState(false);
  const { registerTrack } = useContract();
  const { isConnected } = useWallet();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      const txHash = await registerTrack(
        title.trim(),
        BigInt(totalShares),
        BigInt(sharePrice),
        parseInt(revenueSplit)
      );
      toast.success("Track registered! Transaction submitted", {
        description: `Tx: ${txHash.slice(0, 16)}...`,
      });
      setTitle("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error("Failed to register track", { description: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Music className="h-5 w-5" />
          Register New Track
        </CardTitle>
        <CardDescription>
          List a track with investment shares for fans
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Track title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading || !isConnected}
            required
          />
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                Total Shares
              </label>
              <Input
                type="number"
                value={totalShares}
                onChange={(e) => setTotalShares(e.target.value)}
                disabled={loading || !isConnected}
                required
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                Price/Share
              </label>
              <Input
                type="number"
                value={sharePrice}
                onChange={(e) => setSharePrice(e.target.value)}
                disabled={loading || !isConnected}
                required
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                Rev Split (bps)
              </label>
              <Input
                type="number"
                value={revenueSplit}
                onChange={(e) => setRevenueSplit(e.target.value)}
                disabled={loading || !isConnected}
                required
              />
            </div>
          </div>
          <p className="text-xs text-zinc-400">
            Revenue split in basis points. E.g., 7000 = 70% to investors, 30% to
            artist.
          </p>
          <Button
            type="submit"
            disabled={loading || !isConnected || !title.trim()}
            className="w-full"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Register Track"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
