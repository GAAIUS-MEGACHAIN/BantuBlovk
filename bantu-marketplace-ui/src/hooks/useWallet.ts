import { useState } from 'react';

export function useWallet() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  const connectWallet = () => {
    // Simulate wallet connection (replace with real logic)
    setWalletAddress('0xFAKEWALLETADDRESS');
  };

  return { walletAddress, connectWallet };
}
