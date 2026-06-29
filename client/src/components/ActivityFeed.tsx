"use client";

import { useEvents } from "@/hooks/events";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw, Music, UserPlus, TrendingUp, DollarSign, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const eventIcons: Record<string, React.ReactNode> = {
  artist_registered: <UserPlus className="h-4 w-4 text-green-500" />,
  track_registered: <Music className="h-4 w-4 text-blue-500" />,
  shares_purchased: <TrendingUp className="h-4 w-4 text-purple-500" />,
  revenue_distributed: <DollarSign className="h-4 w-4 text-yellow-500" />,
};

const eventLabels: Record<string, string> = {
  artist_registered: "Artist Registered",
  track_registered: "Track Registered",
  shares_purchased: "Shares Purchased",
  revenue_distributed: "Revenue Distributed",
};

export function ActivityFeed() {
  const { events, loading, error, refresh } = useEvents();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Live Activity Feed</CardTitle>
            <CardDescription>
              Real-time events from contract interactions
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={refresh} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 text-red-500 text-sm p-4">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="text-center text-zinc-400 py-8">
            <RefreshCw className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No events yet</p>
            <p className="text-xs mt-1">
              Events appear when contract functions are called
            </p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {events.map((event, i) => (
              <div
                key={`${event.type}-${event.timestamp}-${i}`}
                className="flex items-start gap-3 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800"
              >
                <div className="mt-0.5">
                  {eventIcons[event.type] || (
                    <AlertCircle className="h-4 w-4 text-zinc-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {eventLabels[event.type] || event.type}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1 truncate">
                    {JSON.stringify(event.data).slice(0, 120)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
