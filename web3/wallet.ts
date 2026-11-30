
import {
  createWalletClient,
  custom,
  type Address,
} from "viem";
import { sepolia } from "viem/chains";

type EthereumProvider = Parameters<typeof custom>[0];

const SEPOLIA_CHAIN_ID = 11155111;

export async function connectWallet(): Promise<{
  address: Address;
  walletClient: ReturnType<typeof createWalletClient>;
}> {
  const ethereum = (
    globalThis as typeof globalThis & {
      ethereum?: EthereumProvider;
    }
  ).ethereum;

  if (!ethereum) {
    throw new Error("MetaMask is not installed.");
  }

  try {
    const walletClient = createWalletClient({
      chain: sepolia,
      transport: custom(ethereum),
    });

    const chainId = await walletClient.getChainId();

    if (chainId !== SEPOLIA_CHAIN_ID) {
      throw new Error(
        "Please switch MetaMask to the Sepolia network."
      );
    }

    const [address] = await walletClient.requestAddresses();

    if (!address) {
      throw new Error("No wallet account was selected.");
    }

    return { address, walletClient };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Sepolia")
    ) {
      throw error;
    }

    throw new Error(
      `Wallet connection failed: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}
