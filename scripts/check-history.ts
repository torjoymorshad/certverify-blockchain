import { getRegistryEventHistory } from "../web3/history.js";
import type { Address } from "viem";

const contractAddress =
  "0xbC5729eAFF9DB5bAdB32f9D1830f875d4B4d5e1c" as Address;

async function main() {
  console.log("Reading CertificateRegistry event history...");

  const events = await getRegistryEventHistory(
    contractAddress,
    12251707n,
  );

  console.log("Total events found:", events.length);

  for (const event of events) {
    console.log({
      eventName: event.eventName,
      blockNumber: event.blockNumber,
      transactionHash: event.transactionHash,
      timestamp: event.timestamp,
    });
  }
}

main().catch(console.error);