import React, { useState } from 'react';
import { BantuAiSdk, Config } from 'bantu-ai-sdk-js';

// TokenFactory: Create tokens with GPU-mined validation
function TokenFactory() {
  const [tokenName, setTokenName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [decimals, setDecimals] = useState(18);
  const [status, setStatus] = useState('');

  async function createToken() {
    setStatus('Creating...');
    try {
      const sdk = new BantuAiSdk(new Config('https://core.bantublovk.com', 'https://chain.bantublovk.com', 'https://bridge.bantublovk.com', 'API_KEY'));
      // Check mined coin balance before creating token
      const balance = await sdk.chain.getRewards('user'); // Replace 'user' with actual user/account
      if (balance < 1) {
        setStatus('Insufficient mined coins to create token');
        return;
      }
      if (typeof sdk.core.createToken === 'function') {
        const result = await sdk.core.createToken({ name: tokenName, symbol, decimals });
        setStatus(result ? 'Token Created' : 'Failed');
      } else {
        setStatus('Token creation not implemented');
      }
    } catch (e: unknown) {
      if (e instanceof Error) setStatus('Error: ' + e.message);
      else setStatus('Unknown error');
    }
  }

  return (
    <div>
      <h2>Create Token</h2>
  <input value={tokenName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTokenName(e.target.value)} placeholder="Token Name" />
  <input value={symbol} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSymbol(e.target.value)} placeholder="Symbol" />
  <input type="number" value={decimals} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDecimals(Number(e.target.value))} placeholder="Decimals" />
      <button onClick={createToken}>Create Token</button>
      <div>Status: {status}</div>
    </div>
  );
}

// DappFactory: Create dApps with GPU-mined compute
function DappFactory() {
  const [dappName, setDappName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('');

  async function createDapp() {
    setStatus('Creating...');
    try {
      const sdk = new BantuAiSdk(new Config('https://core.bantublovk.com', 'https://chain.bantublovk.com', 'https://bridge.bantublovk.com', 'API_KEY'));
      // Check mined coin balance before creating dApp
      const balance = await sdk.chain.getRewards('user'); // Replace 'user' with actual user/account
      if (balance < 1) {
        setStatus('Insufficient mined coins to create dApp');
        return;
      }
      if (typeof sdk.core.createDapp === 'function') {
        const result = await sdk.core.createDapp({ name: dappName, description });
        setStatus(result ? 'Dapp Created' : 'Failed');
      } else {
        setStatus('dApp creation not implemented');
      }
    } catch (e: unknown) {
      if (e instanceof Error) setStatus('Error: ' + e.message);
      else setStatus('Unknown error');
    }
  }

  return (
    <div>
      <h2>Create dApp</h2>
  <input value={dappName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDappName(e.target.value)} placeholder="dApp Name" />
  <input value={description} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDescription(e.target.value)} placeholder="Description" />
      <button onClick={createDapp}>Create dApp</button>
      <div>Status: {status}</div>
    </div>
  );
}

// NFTFactory: Mint NFTs with GPU AI generation
function NFTFactory() {
  const [nftName, setNftName] = useState('');
  const [assetUrl, setAssetUrl] = useState('');
  const [status, setStatus] = useState('');

  async function mintNFT() {
    setStatus('Minting...');
    try {
      const sdk = new BantuAiSdk(new Config('https://core.bantublovk.com', 'https://chain.bantublovk.com', 'https://bridge.bantublovk.com', 'API_KEY'));
      // Check mined coin balance before minting NFT
      const balance = await sdk.chain.getRewards('user'); // Replace 'user' with actual user/account
      if (balance < 1) {
        setStatus('Insufficient mined coins to mint NFT');
        return;
      }
      if (typeof sdk.core.mintNFT === 'function') {
        const result = await sdk.core.mintNFT({ name: nftName, assetUrl });
        setStatus(result ? 'NFT Minted' : 'Failed');
      } else {
        setStatus('NFT minting not implemented');
      }
    } catch (e: unknown) {
      if (e instanceof Error) setStatus('Error: ' + e.message);
      else setStatus('Unknown error');
    }
  }

  return (
    <div>
      <h2>Mint NFT</h2>
  <input value={nftName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNftName(e.target.value)} placeholder="NFT Name" />
  <input value={assetUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAssetUrl(e.target.value)} placeholder="Asset URL" />
      <button onClick={mintNFT}>Mint NFT</button>
      <div>Status: {status}</div>
    </div>
  );
}

export { TokenFactory, DappFactory, NFTFactory };
