export interface Artist {
  name: string;
  total_tracks: number;
}

export interface Track {
  artist: string;
  title: string;
  total_shares: bigint;
  shares_sold: bigint;
  share_price: bigint;
  revenue_split_bps: number;
  total_revenue: bigint;
  active: boolean;
}

export interface ContractEvent {
  type: "artist_registered" | "track_registered" | "shares_purchased" | "revenue_distributed";
  timestamp: number;
  data: Record<string, unknown>;
  txHash?: string;
}

export interface Transaction {
  hash: string;
  status: "pending" | "success" | "failed";
  method: string;
  params?: Record<string, unknown>;
  timestamp: number;
}

export interface WalletState {
  address: string | null;
  network: string;
  balance: string;
  isConnecting: boolean;
  isConnected: boolean;
}
