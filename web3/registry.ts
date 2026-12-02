import {
  createPublicClient,
  http,
  parseAbi,
  type Address,
  type WalletClient,
} from "viem";

import { sepolia } from "viem/chains";

// CertificateRegistry smart contract ABI
export const registryAbi = parseAbi([
  "function registerCertificate(bytes32 certificateHash)",
  "function verifyCertificate(bytes32 certificateHash) view returns (bool)",
  "function getCertificate(bytes32 certificateHash) view returns (address issuer, uint256 issuedAt, bool exists, bool revoked)",
  "function revokeCertificate(bytes32 certificateHash)",
  "function authorizeIssuer(address issuer)",
  "function removeIssuer(address issuer)",
  "function authorizedIssuers(address issuer) view returns (bool)",
  "function owner() view returns (address)",
]);

// Connect to Ethereum Sepolia using PublicNode RPC
export function createRegistryClient() {
  return createPublicClient({
    chain: sepolia,
    transport: http(
      "https://ethereum-sepolia-rpc.publicnode.com"
    ),
  });
}

// Shared blockchain transaction handler
async function executeTransaction(
  walletClient: WalletClient,
  contractAddress: Address,
  functionName:
    | "registerCertificate"
    | "revokeCertificate"
    | "authorizeIssuer"
    | "removeIssuer",
  value: `0x${string}`,
) {
  const chainId = await walletClient.getChainId();

  if (chainId !== sepolia.id) {
    throw new Error(
      "Wallet must be connected to Sepolia."
    );
  }

  const [account] = await walletClient.getAddresses();

  if (!account) {
    throw new Error("Wallet not connected.");
  }

  const client = createRegistryClient();

  // Check whether the transaction can succeed
  await client.simulateContract({
    address: contractAddress,
    abi: registryAbi,
    functionName,
    args: [value],
    account,
  });

  // Request MetaMask transaction approval
  const hash = await walletClient.writeContract({
    address: contractAddress,
    abi: registryAbi,
    functionName,
    args: [value],
    account,
    chain: sepolia,
  });

  // Wait for blockchain confirmation
  const receipt = await client.waitForTransactionReceipt({
    hash,
  });

  if (receipt.status !== "success") {
    throw new Error("Blockchain transaction failed.");
  }

  return {
    hash,
    receipt,
    confirmed: true,
  };
}

// Register certificate
export async function registerCertificate(
  walletClient: WalletClient,
  contractAddress: Address,
  certificateHash: `0x${string}`,
) {
  return executeTransaction(
    walletClient,
    contractAddress,
    "registerCertificate",
    certificateHash,
  );
}

// Verify certificate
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

// Retrieve certificate information
export async function getCertificate(
  contractAddress: Address,
  certificateHash: `0x${string}`,
) {
  const client = createRegistryClient();

  return client.readContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "getCertificate",
    args: [certificateHash],
  });
}

// Revoke certificate
export async function revokeCertificate(
  walletClient: WalletClient,
  contractAddress: Address,
  certificateHash: `0x${string}`,
) {
  return executeTransaction(
    walletClient,
    contractAddress,
    "revokeCertificate",
    certificateHash,
  );
}

// Authorize a new certificate issuer
export async function authorizeIssuer(
  walletClient: WalletClient,
  contractAddress: Address,
  issuerAddress: Address,
) {
  return executeTransaction(
    walletClient,
    contractAddress,
    "authorizeIssuer",
    issuerAddress,
  );
}

// Remove an authorized issuer
export async function removeIssuer(
  walletClient: WalletClient,
  contractAddress: Address,
  issuerAddress: Address,
) {
  return executeTransaction(
    walletClient,
    contractAddress,
    "removeIssuer",
    issuerAddress,
  );
}

// Check issuer authorization
export async function isAuthorizedIssuer(
  contractAddress: Address,
  issuerAddress: Address,
) {
  const client = createRegistryClient();

  return client.readContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "authorizedIssuers",
    args: [issuerAddress],
  });
}

// Retrieve smart contract owner
export async function getContractOwner(
  contractAddress: Address,
) {
  const client = createRegistryClient();

  return client.readContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "owner",
  });
}