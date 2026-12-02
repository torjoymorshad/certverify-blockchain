import {
  createPublicClient,
  http,
  parseAbi,
  type Address,
} from "viem";

import { sepolia } from "viem/chains";

// Events emitted by CertificateRegistry.sol
const historyAbi = parseAbi([
  "event OwnershipTransferred(address indexed previousOwner, address indexed newOwner)",
  "event IssuerAuthorized(address indexed issuer)",
  "event IssuerRemoved(address indexed issuer)",
  "event CertificateRegistered(bytes32 indexed certificateHash, address indexed issuer, uint256 timestamp)",
  "event CertificateRevoked(bytes32 indexed certificateHash, address indexed revokedBy)",
]);

// Connect to Sepolia using PublicNode RPC
const publicClient = createPublicClient({
  chain: sepolia,
  transport: http("https://ethereum-sepolia-rpc.publicnode.com"),
});

// Retrieve all events from the CertificateRegistry contract
export async function getRegistryEventHistory(
  contractAddress: Address,
  fromBlock: bigint,
  toBlock?: bigint,
) {
  const [registrations, revocations, authorizations, removals, transfers] =
    await Promise.all([
      publicClient.getContractEvents({
        address: contractAddress,
        abi: historyAbi,
        eventName: "CertificateRegistered",
        fromBlock,
        toBlock: toBlock ?? "latest",
      }),

      publicClient.getContractEvents({
        address: contractAddress,
        abi: historyAbi,
        eventName: "CertificateRevoked",
        fromBlock,
        toBlock: toBlock ?? "latest",
      }),

      publicClient.getContractEvents({
        address: contractAddress,
        abi: historyAbi,
        eventName: "IssuerAuthorized",
        fromBlock,
        toBlock: toBlock ?? "latest",
      }),

      publicClient.getContractEvents({
        address: contractAddress,
        abi: historyAbi,
        eventName: "IssuerRemoved",
        fromBlock,
        toBlock: toBlock ?? "latest",
      }),

      publicClient.getContractEvents({
        address: contractAddress,
        abi: historyAbi,
        eventName: "OwnershipTransferred",
        fromBlock,
        toBlock: toBlock ?? "latest",
      }),
    ]);

  // Sort events by block number and log index
  const events = [
    ...registrations,
    ...revocations,
    ...authorizations,
    ...removals,
    ...transfers,
  ].sort((a, b) => {
    const blockA = a.blockNumber ?? 0n;
    const blockB = b.blockNumber ?? 0n;

    if (blockA < blockB) return -1;
    if (blockA > blockB) return 1;

    const logA = a.logIndex ?? 0;
    const logB = b.logIndex ?? 0;

    if (logA < logB) return -1;
    if (logA > logB) return 1;

    return 0;
  });

  // Retrieve timestamps for blocks containing events
  const blockNumbers = [
    ...new Set(
      events
        .map((event) => event.blockNumber)
        .filter((block): block is bigint => block !== null),
    ),
  ];

  const blocks = await Promise.all(
    blockNumbers.map(async (blockNumber) => {
      const block = await publicClient.getBlock({ blockNumber });

      return [blockNumber, block.timestamp] as const;
    }),
  );

  const timestampMap = new Map(blocks);

  return events.map((event) => ({
    ...event,
    timestamp:
      event.blockNumber === null
        ? null
        : timestampMap.get(event.blockNumber) ?? null,
  }));
}