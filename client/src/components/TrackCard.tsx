"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Music, Users, DollarSign, Percent } from "lucide-react";
import type { Track } from "@/types";

interface TrackCardProps {
  track: Track | null;
  loading?: boolean;
  error?: string | null;
}

export function TrackCard({ track, loading, error }: TrackCardProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-60 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-red-500">
          {error}
        </CardContent>
      </Card>
    );
  }

  if (!track) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-zinc-400">
          <Music className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>No track data available</p>
        </CardContent>
      </Card>
    );
  }

  const investorShare = track.shares_sold > 0
    ? Number((track.shares_sold * BigInt(10000)) / track.total_shares) / 100
    : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Music className="h-5 w-5 text-blue-600" />
            {track.title}
          </CardTitle>
          <Badge variant={track.active ? "success" : "destructive"}>
            {track.active ? "Active" : "Inactive"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-zinc-400" />
            <div>
              <p className="text-xs text-zinc-500">Shares Sold</p>
              <p className="font-medium">
                {track.shares_sold.toString()} / {track.total_shares.toString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-zinc-400" />
            <div>
              <p className="text-xs text-zinc-500">Price / Share</p>
              <p className="font-medium">{track.share_price.toString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Percent className="h-4 w-4 text-zinc-400" />
            <div>
              <p className="text-xs text-zinc-500">Investor Split</p>
              <p className="font-medium">
                {(track.revenue_split_bps / 100).toFixed(1)}%
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-zinc-400" />
            <div>
              <p className="text-xs text-zinc-500">Total Revenue</p>
              <p className="font-medium">
                {track.total_revenue.toString()}
              </p>
            </div>
          </div>
        </div>
        {track.shares_sold > 0 && (
          <div className="mt-4">
            <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{
                  width: `${Math.min(100, investorShare)}%`,
                }}
              />
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {investorShare.toFixed(1)}% of shares sold
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
