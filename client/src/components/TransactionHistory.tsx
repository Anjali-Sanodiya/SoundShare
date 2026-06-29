"use client";

import { useTransactionStore } from "@/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Clock, CheckCircle, XCircle, Loader2, Trash2 } from "lucide-react";
import { explorerUrl } from "@/lib/utils";

export function TransactionHistory() {
  const { transactions, clearTransactions } = useTransactionStore();

  const statusConfig: Record<
    string,
    { label: string; icon: React.ReactNode; variant: "success" | "destructive" | "warning" }
  > = {
    pending: {
      label: "Pending",
      icon: <Loader2 className="h-3 w-3 animate-spin" />,
      variant: "warning",
    },
    success: {
      label: "Success",
      icon: <CheckCircle className="h-3 w-3" />,
      variant: "success",
    },
    failed: {
      label: "Failed",
      icon: <XCircle className="h-3 w-3" />,
      variant: "destructive",
    },
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>
              Track your contract interactions
            </CardDescription>
          </div>
          {transactions.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearTransactions}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 && (
          <div className="text-center text-zinc-400 py-8">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No transactions yet</p>
            <p className="text-xs mt-1">
              Transactions appear when you interact with the contract
            </p>
          </div>
        )}

        {transactions.length > 0 && (
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {transactions.map((tx) => {
              const cfg = statusConfig[tx.status] || statusConfig.pending;
              return (
                <div
                  key={tx.hash}
                  className="flex items-start gap-3 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm capitalize">
                        {tx.method.replace(/_/g, " ")}
                      </span>
                      <Badge variant={cfg.variant} className="text-xs gap-1">
                        {cfg.icon}
                        {cfg.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1 font-mono">
                      {tx.hash.slice(0, 20)}...
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {new Date(tx.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <a
                    href={explorerUrl(tx.hash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
