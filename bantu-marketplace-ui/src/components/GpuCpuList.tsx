

import React, { useEffect, useState, useCallback, useMemo } from 'react';
// import PropTypes from 'prop-types';
import axios from 'axios';
import { debounce } from 'lodash';
import { Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useWebSocket } from '../hooks/useWebSocket';
import { useWallet } from '../hooks/useWallet';
import { formatCurrency, formatHardwareSpecs } from '../utils/formatters';
import { Hardware, RentalStatus, HardwareType, HardwareProvider } from '../types/hardware';
import { AdminControls } from './AdminControls';
import { RentalModal } from './RentalModal';
import { ErrorBanner } from './ErrorBanner';
import { Pagination } from './Pagination';
import { FilterBar } from './FilterBar';
import { SortBar } from './SortBar';
import { LoadingSpinner } from './LoadingSpinner';

interface GpuCpuListProps {
  userId: string;
  isAdmin?: boolean;
}

const PAGE_SIZE = 20;

export const GpuCpuList: React.FC<GpuCpuListProps> = ({ userId, isAdmin = false }) => {
  const { t } = useTranslation();
  const [hardwareList, setHardwareList] = useState<Hardware[]>([]);
  const [filteredList, setFilteredList] = useState<Hardware[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<{ type?: HardwareType; provider?: HardwareProvider; status?: RentalStatus }>({});
  const [sort, setSort] = useState<string>('price');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState<number>(1);
  const [selectedHardware, setSelectedHardware] = useState<Hardware | null>(null);
  const [showRentalModal, setShowRentalModal] = useState<boolean>(false);
  const [refreshInterval, setRefreshInterval] = useState<number>(10000);
  const { walletAddress, connectWallet } = useWallet();
  const ws = useWebSocket('/ws/hardware');

  // Fetch hardware list from backend
  const fetchHardwareList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/hardware', {
        params: { userId },
        timeout: 5000,
      });
      setHardwareList(response.data);
    } catch (err: any) {
      setError(t('error.fetchHardware', { message: err.message }));
    } finally {
      setLoading(false);
    }
  }, [userId, t]);

  // Real-time updates via WebSocket
  useEffect(() => {
    if (!ws) return;
    ws.on('hardware_update', (data: Hardware[]) => {
      setHardwareList(data);
    });
    ws.on('error', (err: any) => {
      setError(t('error.websocket', { message: err.message }));
    });
    return () => {
      ws.off('hardware_update');
      ws.off('error');
    };
  }, [ws, t]);

  // Polling fallback for hardware list
  useEffect(() => {
    fetchHardwareList();
    const interval = setInterval(fetchHardwareList, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchHardwareList, refreshInterval]);

  // Filtering and sorting logic
  useEffect(() => {
    let list = [...hardwareList];
    if (search) {
      list = list.filter(hw =>
        hw.name.toLowerCase().includes(search.toLowerCase()) ||
        hw.type.toLowerCase().includes(search.toLowerCase()) ||
        hw.provider?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filter.type) {
      list = list.filter(hw => hw.type === filter.type);
    }
    if (filter.provider) {
      list = list.filter(hw => hw.provider === filter.provider);
    }
    if (filter.status) {
      list = list.filter(hw => hw.status === filter.status);
    }
    list.sort((a, b) => {
      if (sort === 'price') {
        return sortDir === 'asc' ? a.price - b.price : b.price - a.price;
      }
      if (sort === 'performance') {
        const aBench = a.benchmark ?? 0;
        const bBench = b.benchmark ?? 0;
        return sortDir === 'asc' ? aBench - bBench : bBench - aBench;
      }
      return 0;
    });
    setFilteredList(list);
  }, [hardwareList, search, filter, sort, sortDir]);

  // Pagination
  const paginatedList = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredList.slice(start, start + PAGE_SIZE);
  }, [filteredList, page]);

  // Debounced search
  const handleSearchChange = useMemo(() => debounce((val: string) => setSearch(val), 300), []);

  // Rental action
  const handleRentClick = async (hardware: Hardware) => {
    if (!walletAddress) {
      connectWallet();
      return;
    }
    setSelectedHardware(hardware);
    setShowRentalModal(true);
  };

  // Admin controls
  const handleAdminAction = async (action: string, hardware: Hardware) => {
    try {
      await axios.post('/api/admin/hardware-action', {
        action,
        hardwareId: hardware.id,
        userId,
      });
      fetchHardwareList();
    } catch (err: any) {
      setError(t('error.adminAction', { message: err.message }));
    }
  };

  // Accessibility: keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setPage(p => Math.min(p + 1, Math.ceil(filteredList.length / PAGE_SIZE)));
      if (e.key === 'ArrowLeft') setPage(p => Math.max(p - 1, 1));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredList.length]);

  // Security: rate limiting for rental actions
  const [lastRentalTime, setLastRentalTime] = useState<number>(0);
  const handleRateLimitedRent = (hardware: Hardware) => {
    const now = Date.now();
    if (now - lastRentalTime < 2000) {
      setError(t('error.rateLimit'));
      return;
    }
    setLastRentalTime(now);
    handleRentClick(hardware);
  };

  // Render
  return (
    <div className="gpu-cpu-list" aria-label={t('aria.hardwareList')}>
      <h2>{t('hardwareList.title')}</h2>
      <ErrorBanner error={error} onClose={() => setError(null)} />
      <FilterBar
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={handleSearchChange}
      />
      <SortBar sort={sort} sortDir={sortDir} onSortChange={setSort} onSortDirChange={setSortDir} />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <ul className="hardware-list" role="list">
            {paginatedList.map(hw => (
              <li key={hw.id} className="hardware-item" role="listitem" tabIndex={0} aria-label={hw.name}>
                <div className="hardware-meta">
                  <Tooltip title={formatHardwareSpecs(hw)}>
                    <span>
                      <strong>{hw.name}</strong> ({hw.type})
                    </span>
                  </Tooltip>
                  <span className="hardware-provider">{hw.provider}</span>
                  <span className="hardware-location">{hw.location}</span>
                  <span className="hardware-benchmark">{t('hardwareList.benchmark')}: {hw.benchmark}</span>
                  <span className="hardware-vram">VRAM: {hw.vram}GB</span>
                  <span className="hardware-cores">Cores: {hw.cores}</span>
                  <span className="hardware-price">{formatCurrency(hw.price)}/hr</span>
                  <span className={`hardware-status status-${hw.status}`}>{t(`hardwareList.status.${hw.status}`)}</span>
                </div>
                <div className="hardware-actions">
                  {hw.status === 'available' ? (
                    <button
                      className="rent-btn"
                      onClick={() => handleRateLimitedRent(hw)}
                      aria-label={t('hardwareList.rentBtn')}
                    >
                      {t('hardwareList.rent')}
                    </button>
                  ) : (
                    <span className="rented-label">{t('hardwareList.rented')}</span>
                  )}
                  {isAdmin && (
                    <AdminControls hardware={hw} onAction={handleAdminAction} />
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={filteredList.length}
            onPageChange={setPage}
          />
        </>
      )}
      {showRentalModal && selectedHardware && (
        <RentalModal
          hardware={selectedHardware}
          userId={userId}
          walletAddress={walletAddress || ''}
          onClose={() => setShowRentalModal(false)}
          onSuccess={() => {
            setShowRentalModal(false);
            fetchHardwareList();
          }}
        />
      )}
    </div>
  );
};



export default GpuCpuList;
