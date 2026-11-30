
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

export function createRegistryClient() {
  return createPublicClient({
    chain: sepolia,
    transport: http(),
  });
}

export async function registerCertificate(
  walletClient: WalletClient,
  contractAddress: Address,
  certificateHash: `0x${string}`,
) {
  const [account] = await walletClient.getAddresses();

  if (!account) {
    throw new Error("Wallet not connected");
  }

  return walletClient.writeContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "registerCertificate",
    args: [certificateHash],
    account,
    chain: sepolia,
  });
}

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
