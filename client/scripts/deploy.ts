/**
 * SoundShare Contract Deployment Script
 *
 * Prerequisites:
 * 1. Install stellar CLI: https://developers.stellar.org/docs/build/smart-contracts/install-cli
 * 2. Generate a funded key: stellar keys generate dev --network testnet --fund
 *
 * Usage:
 *   cd contracts && stellar contract build
 *   stellar contract deploy \
 *     --wasm target/wasm32v1-none/release/soundshare.wasm \
 *     --source-account dev \
 *     --network testnet
 *
 * Then paste the contract address in .env as NEXT_PUBLIC_CONTRACT_ADDRESS
 */

const DEPLOY_INSTRUCTIONS = `
=== SoundShare Deployment Guide ===

Step 1: Build the contract
  cd contract
  stellar contract build

Step 2: Generate a funded testnet account (first time only)
  stellar keys generate dev --network testnet --fund

Step 3: Deploy the contract
  stellar contract deploy \\
    --wasm target/wasm32v1-none/release/soundshare.wasm \\
    --source-account dev \\
    --network testnet

Step 4: Copy the returned Contract ID (C... address)

Step 5: Set it in client/.env
  NEXT_PUBLIC_CONTRACT_ADDRESS=<your-contract-id>

Step 6: (Optional) Bind TypeScript types
  cd client
  stellar contract bindings typescript \\
    --network testnet \\
    --contract-id <your-contract-id> \\
    --output-dir packages/contract

Step 7: Start the frontend
  cd client
  bun dev
`;

console.log(DEPLOY_INSTRUCTIONS);
