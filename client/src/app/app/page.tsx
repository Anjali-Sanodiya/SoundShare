"use client";

import { useState } from "react";
import { RegisterArtistForm } from "@/components/RegisterArtistForm";
import { RegisterTrackForm } from "@/components/RegisterTrackForm";
import { BuySharesForm } from "@/components/BuySharesForm";
import { DistributeRevenueForm } from "@/components/DistributeRevenueForm";
import { TrackCard } from "@/components/TrackCard";
import { useContract } from "@/hooks/contract";
import { useWallet } from "@/hooks/wallet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Track } from "@/types";

export default function AppPage() {
  const { isConnected } = useWallet();
  const { getTrack } = useContract();
  const [searchId, setSearchId] = useState("");
  const [track, setTrack] = useState<Track | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchId.trim()) return;
    setTrackLoading(true);
    setTrackError(null);
    setTrack(null);
    try {
      const result = await getTrack(BigInt(searchId));
      setTrack(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setTrackError(msg);
      toast.error("Track not found", { description: msg });
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">SoundShare App</h1>
        <p className="text-zinc-500 mt-1">
          Register tracks, invest in shares, and distribute revenue
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <RegisterArtistForm />
        <RegisterTrackForm />
        <BuySharesForm />
        <DistributeRevenueForm />
      </div>

      {/* Track Lookup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Track Lookup
          </CardTitle>
          <CardDescription>
            Search for a track by ID to view its details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Input
              type="number"
              placeholder="Track ID (e.g. 1)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              disabled={!isConnected}
            />
            <Button
              onClick={handleSearch}
              disabled={trackLoading || !isConnected || !searchId.trim()}
            >
              {trackLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Search"
              )}
            </Button>
          </div>
          <TrackCard track={track} loading={trackLoading} error={trackError} />
        </CardContent>
      </Card>
    </div>
  );
}
