import {
  createWalletClient,
  custom,
  type Address,
} from "viem";

import { sepolia } from "viem/chains";

type EthereumProvider = Parameters<typeof custom>[0];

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

    // Request wallet connection
    const [address] = await walletClient.requestAddresses();

    if (!address) {
      throw new Error("No wallet account was selected.");
    }

    // Check current network
    const chainId = await walletClient.getChainId();

    // Request switch to Sepolia
    if (chainId !== sepolia.id) {
      await walletClient.switchChain({
        id: sepolia.id,
      });
    }

    // Confirm correct network
    const confirmedChainId = await walletClient.getChainId();

    if (confirmedChainId !== sepolia.id) {
      throw new Error("Please switch MetaMask to Sepolia.");
    }

    return { address, walletClient };

  } catch (error) {
    throw new Error(
      `Wallet connection failed: ${
        error instanceof Error
          ? error.message
          : "Unknown error"
      }`
    );
  }
}