

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ethers } from 'ethers';
import { QRCodeCanvas } from 'qrcode.react';
import axios from 'axios';
import { debounce } from 'lodash';
import { Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';

type ChainType = 'Ethereum' | 'BantuChain' | 'Solana' | 'Polkadot';
type WalletType = 'MetaMask' | 'WalletConnect' | 'Coinbase' | 'Custom';

interface Transaction {
  id: string;
  chain: ChainType;
  wallet: WalletType;
  from: string;
  to: string;
  amount: string;
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: number;
  hash?: string;
  error?: string;
}

const SUPPORTED_CHAINS: ChainType[] = ['Ethereum', 'BantuChain', 'Solana', 'Polkadot'];
const SUPPORTED_WALLETS: WalletType[] = ['MetaMask', 'WalletConnect', 'Coinbase', 'Custom'];

export const WalletConnect: React.FC = () => {
  const { t } = useTranslation();
  const [walletType, setWalletType] = useState<WalletType>('MetaMask');
  const [chainType, setChainType] = useState<ChainType>('Ethereum');
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showTxModal, setShowTxModal] = useState<boolean>(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [refreshInterval, setRefreshInterval] = useState<number>(10000);
  const [connecting, setConnecting] = useState<boolean>(false);
  const [rateLimitTime, setRateLimitTime] = useState<number>(0);

  // Connect wallet logic
  const connectWallet = useCallback(async () => {
    setError('');
    setConnecting(true);
    try {
      if (walletType === 'MetaMask') {
        if (!(window as any).ethereum) {
          setError(t('wallet.noProvider'));
          return;
        }
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        setWalletAddress(address);
        const bal = await provider.getBalance(address);
        setBalance(ethers.formatEther(bal));
      } else if (walletType === 'WalletConnect') {
        // Simulate WalletConnect QR code
        setWalletAddress('wc:FAKE_WALLET_CONNECT_ADDRESS');
        setBalance('100.00');
      } else if (walletType === 'Coinbase') {
        // Simulate Coinbase Wallet
        setWalletAddress('cb:FAKE_COINBASE_ADDRESS');
        setBalance('200.00');
      } else if (walletType === 'Custom') {
        // Simulate custom wallet
        setWalletAddress('custom:FAKE_CUSTOM_ADDRESS');
        setBalance('300.00');
      }
    } catch (err: any) {
      setError(err.message || t('wallet.connectFailed'));
    } finally {
      setConnecting(false);
    }
  }, [walletType, t]);

  // Fetch transaction history from backend
  const fetchTransactions = useCallback(async () => {
    try {
      const response = await axios.get('/api/wallet/transactions', {
        params: { walletAddress, chainType },
        timeout: 5000,
      });
      setTransactions(response.data);
    } catch (err: any) {
      setError(t('wallet.txFetchError', { message: err.message }));
    }
  }, [walletAddress, chainType, t]);

  // Polling for balance and transactions
  useEffect(() => {
    if (!walletAddress) return;
    fetchTransactions();
    const interval = setInterval(fetchTransactions, refreshInterval);
    return () => clearInterval(interval);
  }, [walletAddress, chainType, fetchTransactions, refreshInterval]);

  // Rate limiting for wallet actions
  const handleRateLimitedConnect = () => {
    const now = Date.now();
    if (now - rateLimitTime < 2000) {
      setError(t('wallet.rateLimit'));
      return;
    }
    setRateLimitTime(now);
    connectWallet();
  };

  // Transaction signing
  const signTransaction = async (tx: Transaction) => {
    setError('');
    try {
      // Simulate transaction signing
      await new Promise(res => setTimeout(res, 1000));
      setTransactions(prev => prev.map(t => t.id === tx.id ? { ...t, status: 'confirmed', hash: '0xFAKETXHASH' } : t));
    } catch (err: any) {
      setError(t('wallet.txSignError', { message: err.message }));
      setTransactions(prev => prev.map(t => t.id === tx.id ? { ...t, status: 'failed', error: err.message } : t));
    }
  };

  // UI/UX: wallet selection
  const walletOptions = SUPPORTED_WALLETS.map(w => <option key={w} value={w}>{w}</option>);
  const chainOptions = SUPPORTED_CHAINS.map(c => <option key={c} value={c}>{c}</option>);

  // Render
  return (
    <div className="wallet-connect" aria-label={t('aria.walletConnect')}>
      <h2>{t('wallet.title')}</h2>
      <div className="wallet-controls">
        <label>{t('wallet.selectWallet')}</label>
        <select value={walletType} onChange={e => setWalletType(e.target.value as WalletType)}>{walletOptions}</select>
        <label>{t('wallet.selectChain')}</label>
        <select value={chainType} onChange={e => setChainType(e.target.value as ChainType)}>{chainOptions}</select>
        <button onClick={handleRateLimitedConnect} disabled={connecting}>{connecting ? t('wallet.connecting') : t('wallet.connect')}</button>
      </div>
      {walletAddress ? (
        <div className="wallet-info">
          <p>{t('wallet.connected')}: <strong>{walletAddress}</strong></p>
          <p>{t('wallet.balance')}: <strong>{balance} {chainType === 'Ethereum' ? 'ETH' : chainType === 'BantuChain' ? 'BBK' : chainType === 'Solana' ? 'SOL' : 'DOT'}</strong></p>
          {walletType === 'WalletConnect' && (
            <div className="wallet-qrcode">
              <Tooltip title={t('wallet.qrTooltip')}>
                <QRCodeCanvas value={walletAddress || ''} size={128} />
              </Tooltip>
            </div>
          )}
        </div>
      ) : null}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div className="wallet-tx-history">
        <h3>{t('wallet.txHistory')}</h3>
        {transactions.length === 0 ? (
          <p>{t('wallet.noTx')}</p>
        ) : (
          <ul>
            {transactions.map(tx => (
              <li key={tx.id} className="tx-item">
                <span>{t('wallet.txId')}: {tx.id}</span>
                <span>{t('wallet.txChain')}: {tx.chain}</span>
                <span>{t('wallet.txWallet')}: {tx.wallet}</span>
                <span>{t('wallet.txFrom')}: {tx.from}</span>
                <span>{t('wallet.txTo')}: {tx.to}</span>
                <span>{t('wallet.txAmount')}: {tx.amount}</span>
                <span>{t('wallet.txStatus')}: {t(`wallet.txStatus.${tx.status}`)}</span>
                <span>{t('wallet.txTimestamp')}: {new Date(tx.timestamp).toLocaleString()}</span>
                {tx.hash && <span>{t('wallet.txHash')}: {tx.hash}</span>}
                {tx.error && <span style={{ color: 'red' }}>{t('wallet.txError')}: {tx.error}</span>}
                <button onClick={() => { setSelectedTx(tx); setShowTxModal(true); }}>{t('wallet.txDetails')}</button>
                {tx.status === 'pending' && <button onClick={() => signTransaction(tx)}>{t('wallet.signTx')}</button>}
              </li>
            ))}
          </ul>
        )}
      </div>
      {showTxModal && selectedTx && (
        <div className="tx-modal" tabIndex={-1} aria-modal="true" role="dialog" style={{ background: '#fff', border: '1px solid #ccc', padding: 24, position: 'fixed', top: '20%', left: '50%', transform: 'translate(-50%, 0)', zIndex: 1000, minWidth: 400 }}>
          <h3>{t('wallet.txDetailsTitle')}</h3>
          <div className="tx-details">
            <span>{t('wallet.txId')}: {selectedTx.id}</span>
            <span>{t('wallet.txChain')}: {selectedTx.chain}</span>
            <span>{t('wallet.txWallet')}: {selectedTx.wallet}</span>
            <span>{t('wallet.txFrom')}: {selectedTx.from}</span>
            <span>{t('wallet.txTo')}: {selectedTx.to}</span>
            <span>{t('wallet.txAmount')}: {selectedTx.amount}</span>
            <span>{t('wallet.txStatus')}: {t(`wallet.txStatus.${selectedTx.status}`)}</span>
            <span>{t('wallet.txTimestamp')}: {new Date(selectedTx.timestamp).toLocaleString()}</span>
            {selectedTx.hash && <span>{t('wallet.txHash')}: {selectedTx.hash}</span>}
            {selectedTx.error && <span style={{ color: 'red' }}>{t('wallet.txError')}: {selectedTx.error}</span>}
          </div>
          <button onClick={() => setShowTxModal(false)}>{t('wallet.close')}</button>
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
