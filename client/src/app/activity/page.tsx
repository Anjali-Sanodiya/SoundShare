"use client";

import { ActivityFeed } from "@/components/ActivityFeed";
import { TransactionHistory } from "@/components/TransactionHistory";

export default function ActivityPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Activity</h1>
        <p className="text-zinc-500 mt-1">
          Real-time events and transaction history
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <ActivityFeed />
        <TransactionHistory />
      </div>
    </div>
  );
}
