"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { getServer, getContract, scvToNative } from "@/lib/stellar";
import { xdr } from "@stellar/stellar-sdk";
import type { ContractEvent } from "@/types";

const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

interface RawContractEvent {
  type: string;
  ledger: number;
  ledgerClosedAt: string;
  contractId: string;
  id: string;
  pagingToken: string;
  topic: xdr.ScVal[];
  value: xdr.ScVal;
  inSuccessfulContractCall: boolean;
}

export function useEvents(pollIntervalMs = 8000) {
  const [events, setEvents] = useState<ContractEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pagingTokenRef = useRef<string | undefined>(undefined);
  const mountedRef = useRef(false);

  const processEvents = useCallback(
    (rawEvents: RawContractEvent[]) => {
      const processed: ContractEvent[] = [];

      for (const raw of rawEvents) {
        if (!raw.inSuccessfulContractCall) continue;

        try {
          const topics = raw.topic.map((t) => scvToNative<string>(t));
          const eventType = topics[0] || "unknown";

          const val = raw.value;
          const valueStr = scvToNative<unknown>(val);

          processed.push({
            type: eventType as ContractEvent["type"],
            timestamp: new Date(raw.ledgerClosedAt).getTime(),
            data: {
              topics,
              value: valueStr,
            },
          });

          if (raw.pagingToken) {
            pagingTokenRef.current = raw.pagingToken;
          }
        } catch {
          // Skip events we can't parse
        }
      }

      return processed;
    },
    []
  );

  const fetchEvents = useCallback(async () => {
    if (!CONTRACT_ADDRESS) return;

    try {
      const server = getServer();

      const response = await server.getEvents({
        startLedger: 0,
        filters: [
          {
            type: "contract",
            contractIds: [CONTRACT_ADDRESS],
          },
        ],
        limit: 50,
      });

      const newEvents = processEvents(
        response.events as unknown as RawContractEvent[]
      );

      if (newEvents.length > 0) {
        setEvents((prev) => {
          const existing = new Set(prev.map((e) => `${e.type}-${e.timestamp}`));
          const unique = newEvents.filter(
            (e) => !existing.has(`${e.type}-${e.timestamp}`)
          );
          return [...unique, ...prev].slice(0, 100);
        });
      }

      setLoading(false);
      setError(null);
    } catch (err) {
      setError(String(err));
      setLoading(false);
    }
  }, [processEvents]);

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;

    fetchEvents();

    const interval = setInterval(fetchEvents, pollIntervalMs);
    return () => clearInterval(interval);
  }, [fetchEvents, pollIntervalMs]);

  return { events, loading, error, refresh: fetchEvents };
}
