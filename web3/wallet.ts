
import { createWalletClient, custom, type Address } from "viem";
import { sepolia } from "viem/chains";

type EthereumProvider = Parameters<typeof custom>[0];

export async function connectWallet(): Promise<{
  address: Address;
  walletClient: ReturnType<typeof createWalletClient>;
}> {
  const ethereum = (globalThis as typeof globalThis & {
    ethereum?: EthereumProvider;
  }).ethereum;

  if (!ethereum) {
    throw new Error("MetaMask is not installed.");
  }

  const walletClient = createWalletClient({
    chain: sepolia,
    transport: custom(ethereum),
  });

  const [address] = await walletClient.requestAddresses();

  return { address, walletClient };
}
