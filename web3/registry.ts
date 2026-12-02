import {
  createPublicClient,
  http,
  type Address,
  type WalletClient,
} from "viem";

import { sepolia } from "viem/chains";

export const registryAbi = [
  {
    type: "function",
    name: "registerCertificate",
    stateMutability: "nonpayable",
    inputs: [{ name: "certificateHash", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "function",
    name: "verifyCertificate",
    stateMutability: "view",
    inputs: [{ name: "certificateHash", type: "bytes32" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "getCertificate",
    stateMutability: "view",
    inputs: [{ name: "certificateHash", type: "bytes32" }],
    outputs: [
      { name: "issuer", type: "address" },
      { name: "issuedAt", type: "uint256" },
      { name: "exists", type: "bool" },
      { name: "revoked", type: "bool" },
    ],
  },
] as const;

// Connect to Ethereum Sepolia using PublicNode RPC
export function createRegistryClient() {
  return createPublicClient({
    chain: sepolia,
    transport: http(
      "https://ethereum-sepolia-rpc.publicnode.com"
    ),
  });
}

// Register a certificate on the blockchain
export async function registerCertificate(
  walletClient: WalletClient,
  contractAddress: Address,
  certificateHash: `0x${string}`,
) {
  if (walletClient.chain?.id !== sepolia.id) {
    throw new Error("Wallet must be connected to Sepolia.");
  }

  const [account] = await walletClient.getAddresses();

  if (!account) {
    throw new Error("Wallet not connected.");
  }

  const client = createRegistryClient();

  const hash = await walletClient.writeContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "registerCertificate",
    args: [certificateHash],
    account,
    chain: sepolia,
  });

  const receipt = await client.waitForTransactionReceipt({
    hash,
  });

  if (receipt.status !== "success") {
    throw new Error(
      "Certificate registration transaction failed."
    );
  }

  return {
    hash,
    receipt,
    confirmed: true,
  };
}

// Verify a certificate against the blockchain
export async function verifyCertificate(
  contractAddress: Address,
  certificateHash: `0x${string}`,
) {
  const client = createRegistryClient();

  return client.readContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "verifyCertificate",
    args: [certificateHash],
  });
}