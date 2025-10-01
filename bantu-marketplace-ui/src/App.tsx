
import React, { useState } from 'react';


import GpuCpuList from './components/GpuCpuList';
import RentalModal from './components/RentalModal';
import JobDashboard from './components/JobDashboard';
import WalletConnect from './components/WalletConnect';
import ApiCloudPanel from './components/ApiCloudPanel';

// Governance/Admin Panel
const GovernancePanel: React.FC<{ fee: number; onFeeChange: (fee: number) => void }> = ({ fee, onFeeChange }) => (
  <div style={{ marginTop: 24, border: '1px solid #eee', padding: 16 }}>
    <h2>Admin/DAO Governance Panel</h2>
    <label>
      Service Fee (%):
      <input
        type="number"
        min={0.1}
        max={0.5}
        step={0.01}
        value={fee}
        onChange={e => onFeeChange(Number(e.target.value))}
        style={{ marginLeft: 8 }}
      />
    </label>
    <p style={{ color: '#888', marginTop: 8 }}>Fee is dynamically adjustable by DAO. All changes are enforced on-chain.</p>
  </div>
);





import React, { useState, useEffect } from 'react';
import GpuCpuList from './components/GpuCpuList';
import RentalModal from './components/RentalModal';
import JobDashboard from './components/JobDashboard';
import WalletConnect from './components/WalletConnect';
import ApiCloudPanel from './components/ApiCloudPanel';

// Governance/Admin Panel
const GovernancePanel: React.FC<{ fee: number; onFeeChange: (fee: number) => void }> = ({ fee, onFeeChange }) => (
  <div style={{ marginTop: 24, border: '1px solid #eee', padding: 16 }}>
    <h2>Admin/DAO Governance Panel</h2>
    <label>
      Service Fee (%):
      <input
        type="number"
        min={0.1}
        max={0.5}
        step={0.01}
        value={fee}
        onChange={e => onFeeChange(Number(e.target.value))}
        style={{ marginLeft: 8 }}
      />
    </label>
    <p style={{ color: '#888', marginTop: 8 }}>Fee is dynamically adjustable by DAO. All changes are enforced on-chain.</p>
  </div>
);

function App() {
  // State for hardware, jobs, rental modal, wallet, fees, governance, NFT/token/dApp creation
  const [hardwareList, setHardwareList] = useState<any[]>([]);
  const [rentalModalOpen, setRentalModalOpen] = useState(false);
  const [selectedHardware, setSelectedHardware] = useState<any>(null);
  const [rentedHardware, setRentedHardware] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fee, setFee] = useState(0.3); // Default fee: 0.3%
  const [livePrice, setLivePrice] = useState<number | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('');
  const [nftModalOpen, setNftModalOpen] = useState(false);
  const [tokenModalOpen, setTokenModalOpen] = useState(false);
  const [dappModalOpen, setDappModalOpen] = useState(false);
  const [governanceParams, setGovernanceParams] = useState<any>({});

  // Fetch hardware listings from backend API
  useEffect(() => {
    setLoading(true);
    fetch('/api/hardware')
      .then(res => res.json())
      .then(data => {
        setHardwareList(data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch hardware listings.');
        setLoading(false);
      });
  }, []);

  // Fetch live coin price from backend/oracle
  useEffect(() => {
    fetch('/api/coin-price')
      .then(res => res.json())
      .then(data => setLivePrice(data.price))
      .catch(() => setLivePrice(null));
  }, []);

  // Fetch jobs from backend API
  useEffect(() => {
    fetch('/api/jobs')
      .then(res => res.json())
      .then(data => setRentedHardware(data))
      .catch(() => {});
  }, []);

  // Fetch governance parameters
  useEffect(() => {
    fetch('/api/governance-params')
      .then(res => res.json())
      .then(data => setGovernanceParams(data))
      .catch(() => {});
  }, []);

  // Handler to open rental modal with selected hardware
  const handleRentClick = (hardware: any) => {
    setSelectedHardware(hardware);
    setRentalModalOpen(true);
  };

  // Handler to close rental modal
  const handleCloseModal = () => {
    setRentalModalOpen(false);
    setSelectedHardware(null);
  };

  // Confirm rental via backend API
  const handleConfirmRental = async (hardware: any) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/rent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hardwareId: hardware.id, fee }),
      });
      if (!res.ok) throw new Error('Rental failed');
      const job = await res.json();
      setRentedHardware([...rentedHardware, job]);
      setRentalModalOpen(false);
      setSelectedHardware(null);
    } catch (err) {
      setError('Rental failed.');
    }
    setLoading(false);
  };

  // Handler for fee change (admin/DAO)
  const handleFeeChange = (newFee: number) => {
    setFee(newFee);
    fetch('/api/set-fee', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fee: newFee }),
    });
  };

  // Handler for wallet connect (simulate)
  const handleWalletConnect = async () => {
    setWalletAddress('0x123...abc');
    setBalance('100.0');
  };

  // Handler for NFT creation
  const handleCreateNFT = async (nftData: any) => {
    setLoading(true);
    try {
      await fetch('/api/create-nft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nftData),
      });
      setNftModalOpen(false);
    } catch (err) {
      setError('NFT creation failed.');
    }
    setLoading(false);
  };

  // Handler for token creation
  const handleCreateToken = async (tokenData: any) => {
    setLoading(true);
    try {
      await fetch('/api/create-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tokenData),
      });
      setTokenModalOpen(false);
    } catch (err) {
      setError('Token creation failed.');
    }
    setLoading(false);
  };

  // Handler for dApp creation
  const handleCreateDapp = async (dappData: any) => {
    setLoading(true);
    try {
      await fetch('/api/create-dapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dappData),
      });
      setDappModalOpen(false);
    } catch (err) {
      setError('dApp creation failed.');
    }
    setLoading(false);
  };

  return (
    <div className="App" style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <h1>BantuBlovk GPU/CPU Marketplace</h1>
      <nav style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <span>Marketplace</span>
        <span>Jobs</span>
        <span>Wallet</span>
        <span>API/Cloud</span>
        <span onClick={() => setNftModalOpen(true)} style={{ cursor: 'pointer', color: '#007bff' }}>Create NFT</span>
        <span onClick={() => setTokenModalOpen(true)} style={{ cursor: 'pointer', color: '#007bff' }}>Create Token</span>
        <span onClick={() => setDappModalOpen(true)} style={{ cursor: 'pointer', color: '#007bff' }}>Create dApp</span>
      </nav>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ marginBottom: 16 }}>
        <strong>Live Coin Price:</strong> {livePrice !== null ? `$${livePrice}` : 'Loading...'}
        <br />
        <strong>Marketplace Fee:</strong> {fee}% (set by DAO)
        <br />
        <span style={{ color: '#888' }}>All fees are enforced on-chain and are always very low (0.1%–0.5%).</span>
      </div>
      <GpuCpuList hardwareList={hardwareList} onRentClick={handleRentClick} />
      <RentalModal isOpen={rentalModalOpen} onClose={handleCloseModal} selectedHardware={selectedHardware} onConfirmRental={handleConfirmRental} />
      <JobDashboard rentedHardware={rentedHardware} />
      <WalletConnect />
      <ApiCloudPanel />
      <GovernancePanel fee={fee} onFeeChange={handleFeeChange} />
      {/* NFT, Token, dApp creation modals (pseudo-code, expand in next iterations) */}
      {nftModalOpen && (
        <div className="modal" style={{ background: '#fff', border: '1px solid #ccc', padding: 24, position: 'fixed', top: '20%', left: '50%', transform: 'translate(-50%, 0)', zIndex: 1000 }}>
          <h2>Create NFT</h2>
          {/* NFT creation form here */}
          <button onClick={() => handleCreateNFT({ name: 'NFT', data: '...' })}>Mint NFT</button>
          <button onClick={() => setNftModalOpen(false)}>Cancel</button>
        </div>
      )}
      {tokenModalOpen && (
        <div className="modal" style={{ background: '#fff', border: '1px solid #ccc', padding: 24, position: 'fixed', top: '20%', left: '50%', transform: 'translate(-50%, 0)', zIndex: 1000 }}>
          <h2>Create Token</h2>
          {/* Token creation form here */}
          <button onClick={() => handleCreateToken({ name: 'Token', supply: 1000000 })}>Mint Token</button>
          <button onClick={() => setTokenModalOpen(false)}>Cancel</button>
        </div>
      )}
      {dappModalOpen && (
        <div className="modal" style={{ background: '#fff', border: '1px solid #ccc', padding: 24, position: 'fixed', top: '20%', left: '50%', transform: 'translate(-50%, 0)', zIndex: 1000 }}>
          <h2>Create dApp</h2>
          {/* dApp creation form here */}
          <button onClick={() => handleCreateDapp({ name: 'dApp', code: '...' })}>Deploy dApp</button>
          <button onClick={() => setDappModalOpen(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
}

export default App;
