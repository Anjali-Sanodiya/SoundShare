import {
  rpc,
  Contract,
  nativeToScVal,
  scValToNative,
  Address,
  TransactionBuilder,
  Networks,
  Operation,
  Account,
  xdr,
} from "@stellar/stellar-sdk";

const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL || "https://soroban-testnet.stellar.org";
const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE ||
  "Test SDF Network ; September 2015";

export function getRpcUrl() {
  return RPC_URL;
}

export function getNetworkPassphrase() {
  return NETWORK_PASSPHRASE;
}

export function getServer() {
  return new rpc.Server(RPC_URL);
}

export function getContract(contractId: string): Contract {
  return new Contract(contractId);
}

// --- ScVal converters ---

export function toScValString(v: string): xdr.ScVal {
  return nativeToScVal(v, { type: "string" });
}

export function toScValU32(v: number): xdr.ScVal {
  return nativeToScVal(v, { type: "u32" });
}

export function toScValI128(v: bigint): xdr.ScVal {
  return nativeToScVal(v, { type: "i128" });
}

export function toScValAddress(v: string): xdr.ScVal {
  return new Address(v).toScVal();
}

export function toScValBool(v: boolean): xdr.ScVal {
  return nativeToScVal(v);
}

export function toScValU64(v: bigint): xdr.ScVal {
  return nativeToScVal(v, { type: "u64" });
}

export function toScValSymbol(v: string): xdr.ScVal {
  return nativeToScVal(v, { type: "symbol" });
}

export function scvToNative<T>(val: xdr.ScVal): T {
  return scValToNative(val) as T;
}

// --- Read helper (simulate only) ---

export async function readContract<T>(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  source?: string
): Promise<T> {
  const server = getServer();
  const contract = new Contract(contractId);
  const op = contract.call(method, ...args);

  // Use a dummy account for read-only simulation
  const dummyAccount = new Account(
    "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
    "0"
  );

  const tx = new TransactionBuilder(dummyAccount, {
    fee: "100",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(op)
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);

  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(`Simulation failed: ${sim.error}`);
  }

  if (!sim.result?.retval) {
    throw new Error("No result returned from simulation");
  }

  return scvToNative<T>(sim.result.retval);
}

// --- Write helper (simulate + send) ---

export async function sendTransaction(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  signTransaction: (xdr: string) => Promise<string>,
  publicKey: string
): Promise<{ hash: string; status: string }> {
  const server = getServer();
  const contract = new Contract(contractId);
  const op = contract.call(method, ...args);

  const sourceAccount = await server.getAccount(publicKey);

  const tx = new TransactionBuilder(sourceAccount, {
    fee: "100",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(op)
    .setTimeout(30)
    .build();

  // Step 1: Simulate
  const sim = await server.simulateTransaction(tx);

  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(`Simulation failed: ${sim.error}`);
  }

  // Step 2: Assemble
  if (!sim.transactionData) {
    throw new Error("Transaction data missing from simulation");
  }

  const assembledTx = rpc.assembleTransaction(tx, sim).build();

  // Step 3: Sign
  const signedXdr = await signTransaction(assembledTx.toXDR());
  const signedTx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);

  // Step 4: Send
  const sendResult = await server.sendTransaction(signedTx);

  if (sendResult.status === "ERROR") {
    const errMsg = sendResult.errorResult
      ? sendResult.errorResult.result().toXDR()
      : "Unknown error";
    throw new Error(`Transaction failed: ${errMsg}`);
  }

  return {
    hash: sendResult.hash,
    status: sendResult.status,
  };
}

// --- Transaction status polling ---

export async function getTransactionStatus(
  hash: string
): Promise<{ status: "pending" | "success" | "failed"; result?: xdr.ScVal }> {
  const server = getServer();
  const tx = await server.getTransaction(hash);

  if (tx.status === rpc.Api.GetTransactionStatus.NOT_FOUND) {
    return { status: "pending" };
  }

  if (tx.status === rpc.Api.GetTransactionStatus.FAILED) {
    return { status: "failed" };
  }

  const retval =
    "returnValue" in tx ? (tx.returnValue as xdr.ScVal | undefined) : undefined;
  return {
    status: "success",
    result: retval,
  };
}
