# SoundShare 🎵

A decentralized music royalty platform built on **Stellar Soroban** where artists can raise capital from fans through investment shares and automatically split streaming revenue.

## Overview

SoundShare enables a transparent, trustless music economy:

- **Artists** register tracks, set revenue split percentages, and offer shares to fans
- **Fans** invest in tracks by purchasing shares, becoming stakeholders
- **Revenue** from streaming is automatically split proportionally to all shareholders
- **Real-time tracking** of shares, revenue, and payouts via live event feed

## Features

### Smart Contract (Soroban)
- Artist registration with profile management
- Track registration with configurable share parameters
- Fan investment through share purchases
- Automated revenue distribution between artists and investors
- On-chain events for every interaction

### Frontend (Next.js)
- Wallet integration via StellarWalletsKit (Freighter, Lobstr, etc.)
- Connect/disconnect with wallet selection modal
- Dashboard with wallet address, XLM balance, and network info
- Register as artist, add tracks, buy shares, distribute revenue
- Real-time activity feed from contract events (polling every 8s)
- Transaction history with pending/success/failed status
- Explorer links for every transaction
- Responsive design with dark mode support
- Toast notifications, skeleton loaders, empty/error states

### Wallet Integration
- Multi-wallet support (Freighter, Lobstr, XBull, etc.)
- Wallet selection modal via StellarWalletsKit
- User-friendly error handling for:
  - Wallet not found
  - User rejected connection
  - Insufficient balance
  - Transaction failures

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Rust + Soroban SDK v25 |
| Blockchain | Stellar Testnet |
| Frontend | Next.js 16, TypeScript |
| Styling | Tailwind CSS v4 |
| UI | shadcn/ui-style components |
| Wallet | @creit.tech/stellar-wallets-kit |
| SDK | @stellar/stellar-sdk v16 |
| State | Zustand |
| Queries | TanStack Query |
| Toasts | sonner |
| Icons | lucide-react |

## Project Structure

```
├── contract/
│   ├── Cargo.toml                  # Workspace root
│   ├── contracts/contract/
│   │   ├── Cargo.toml              # Contract crate
│   │   ├── Makefile                # Build/test commands
│   │   └── src/
│   │       ├── lib.rs              # Contract logic
│   │       └── test.rs             # Contract tests
│   └── target/
│       └── wasm32v1-none/release/
│           └── soundshare.wasm     # Compiled contract
├── client/
│   ├── .env.example                # Environment variables
│   ├── package.json
│   ├── next.config.ts
│   ├── scripts/
│   │   └── deploy.ts               # Deployment instructions
│   └── src/
│       ├── app/
│       │   ├── layout.tsx           # Root layout
│       │   ├── globals.css          # Global styles
│       │   ├── page.tsx             # Home page
│       │   ├── dashboard/page.tsx   # Wallet dashboard
│       │   ├── app/page.tsx         # Main application
│       │   └── activity/page.tsx    # Activity feed
│       ├── components/
│       │   ├── ui/                  # shadcn-style primitives
│       │   │   ├── button.tsx
│       │   │   ├── card.tsx
│       │   │   ├── input.tsx
│       │   │   ├── badge.tsx
│       │   │   └── skeleton.tsx
│       │   ├── Navbar.tsx
│       │   ├── WalletConnect.tsx
│       │   ├── Providers.tsx
│       │   ├── RegisterArtistForm.tsx
│       │   ├── RegisterTrackForm.tsx
│       │   ├── BuySharesForm.tsx
│       │   ├── DistributeRevenueForm.tsx
│       │   ├── TrackCard.tsx
│       │   ├── ActivityFeed.tsx
│       │   └── TransactionHistory.tsx
│       ├── hooks/
│       │   ├── wallet.ts            # Wallet hooks
│       │   ├── contract.ts          # Contract interaction hooks
│       │   └── events.ts            # Real-time event polling
│       ├── lib/
│       │   ├── stellar.ts           # Stellar SDK helpers
│       │   └── utils.ts             # Utility functions
│       ├── store/
│       │   └── index.ts             # Zustand stores
│       └── types/
│           └── index.ts             # TypeScript types
├── contract/
│   └── ... (duplicated, see above)
└── README.md
```

## Setup

### Prerequisites

- Rust 1.84+ with `wasm32v1-none` target
- Node.js 20+ / Bun 1.3+
- Stellar CLI (`stellar`)
- A Stellar wallet (Freighter browser extension recommended)

### Environment Variables

Copy `.env.example` to `.env`:

```bash
cp client/.env.example client/.env
```

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_RPC_URL` | Soroban RPC endpoint | `https://soroban-testnet.stellar.org` |
| `NEXT_PUBLIC_NETWORK_PASSPHRASE` | Network passphrase | `Test SDF Network ; September 2015` |
| `NEXT_PUBLIC_CONTRACT_ADDRESS` | Deployed contract ID | (set after deployment) |

### Wallet Setup

1. Install [Freighter Wallet](https://freighter.app) browser extension
2. Create a wallet and fund it via the [Stellar Testnet Friendbot](https://friendbot.stellar.org/)
3. Or use any supported wallet (Lobstr, XBull, etc.)

## Smart Contract

### Build & Test

```bash
cd contract
make test        # Run tests
make build       # Build WASM
```

The contract was built using TDD (Test-Driven Development) — tests were written first, then the implementation.

### Contract Functions

| Function | Parameters | Auth | Description |
|----------|-----------|------|-------------|
| `register_artist` | `address`, `name` | ✅ Caller | Register as an artist |
| `register_track` | `artist`, `title`, `total_shares`, `share_price`, `revenue_split_bps` | ✅ Artist | Register a new track with shares |
| `buy_shares` | `investor`, `track_id`, `shares` | ✅ Caller | Purchase shares in a track |
| `distribute_revenue` | `distributor`, `track_id`, `total_amount` | ✅ Caller | Distribute revenue proportionally |
| `get_artist` | `address` | ❌ | Get artist profile |
| `get_track` | `track_id` | ❌ | Get track details |
| `get_investor_shares` | `track_id`, `investor` | ❌ | Get investor's shares |
| `get_artist_tracks` | `artist` | ❌ | Get all tracks by artist |
| `get_track_count` | - | ❌ | Get total tracks |

### Revenue Split Model

- `revenue_split_bps` is in basis points (e.g., `7000` = 70%)
- When revenue is distributed:
  - `investor_cut = total_amount * revenue_split_bps / 10000`
  - `artist_cut = total_amount - investor_cut`
- Investor payouts are proportional to share ownership

### Events

| Event | Payload |
|-------|---------|
| `artist_registered` | `(address, name)` |
| `track_registered` | `(track_id, title, total_shares, share_price, revenue_split_bps)` |
| `shares_purchased` | `(track_id, investor, shares)` |
| `revenue_distributed` | `(track_id, total_amount, investor_cut, artist_cut)` |

## Deployment

### Deploy Contract to Testnet

```bash
# Build
cd contract
stellar contract build

# Generate funded key (first time only)
stellar keys generate dev --network testnet --fund

# Deploy
stellar contract deploy \
  --wasm target/wasm32v1-none/release/soundshare.wasm \
  --source-account dev \
  --network testnet

# Copy the returned Contract ID (C...)
```

### Configure Frontend

```bash
# Set the contract address
echo "NEXT_PUBLIC_CONTRACT_ADDRESS=C..." >> client/.env
```

### Generate TypeScript Bindings (Optional)

```bash
cd client
stellar contract bindings typescript \
  --network testnet \
  --contract-id <CONTRACT_ADDRESS> \
  --output-dir packages/contract
```

### Start Development Server

```bash
cd client
bun dev
```

## Local Development

```bash
# Terminal 1: Contract
cd contract
cargo test --lib  # Watch tests

# Terminal 2: Frontend
cd client
bun dev           # http://localhost:3000
```

## Vercel Deployment

1. Push to GitHub
2. Import project in Vercel
3. Set environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_RPC_URL`
   - `NEXT_PUBLIC_NETWORK_PASSPHRASE`
   - `NEXT_PUBLIC_CONTRACT_ADDRESS`
4. Deploy

## Contract Address

Deployed at: `CONTRACT_ADDRESS_HERE`

## Transaction Hash

Latest deployment tx: `TRANSACTION_HASH_HERE`

## Git Plan

1. **Project setup & wallet integration** — Next.js project, StellarWalletsKit, Zustand store
2. **Smart contract & frontend integration** — Soroban contract, TDD, contract hooks
3. **Real-time events & transaction tracking** — Event polling, transaction history
4. **UI polish & documentation** — shadcn/ui components, dark mode, README

## License

MIT
