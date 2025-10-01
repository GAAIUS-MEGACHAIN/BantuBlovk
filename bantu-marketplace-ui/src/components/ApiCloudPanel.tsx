
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { debounce } from 'lodash';
import { Tooltip } from '@mui/material';

// Fallback translation function for tests and environments without i18n
const fallbackT = (key: string, opts?: any) => {
  const dict: Record<string, string> = {
    'apiCloudPanel.title': 'API & Cloud Connectors',
    'apiCloudPanel.searchPlaceholder': 'Search API keys...',
    'apiCloudPanel.noKeys': 'No API keys found.',
    'apiCloudPanel.revoked': 'Revoked',
    'apiCloudPanel.active': 'Active',
    'apiCloudPanel.usage': 'Usage',
    'apiCloudPanel.billing': 'Billing',
    'apiCloudPanel.quota': 'Quota',
    'apiCloudPanel.createdAt': 'Created',
    'apiCloudPanel.lastUsedAt': 'Last Used',
    'apiCloudPanel.details': 'Details',
    'apiCloudPanel.rotate': 'Rotate',
    'apiCloudPanel.revoke': 'Revoke',
    'apiCloudPanel.keyDetails': 'API Key Details',
    'apiCloudPanel.status': 'Status',
    'apiCloudPanel.key': 'Key',
    'apiCloudPanel.close': 'Close',
    'apiCloudPanel.usageAnalytics': 'Usage Analytics',
    'apiCloudPanel.noUsage': 'No usage data.',
    'apiCloudPanel.fetchError': 'Failed to fetch API keys.',
    'apiCloudPanel.usageError': 'Failed to fetch usage stats.',
    'apiCloudPanel.rateLimit': 'Please wait before performing another action.',
    'aria.apiCloudPanel': 'API & Cloud Connectors Panel',
    'pagination.prev': 'Previous',
    'pagination.next': 'Next',
    'pagination.page': 'Page',
    'pagination.of': 'of',
  };
  return dict[key] || key;
};

type CloudProvider = 'AWS' | 'Azure' | 'GoogleCloud' | 'Custom';

interface ApiKey {
  id: string;
  name: string;
  key: string;
  createdAt: number;
  lastUsedAt?: number;
  revoked: boolean;
  usage: number;
  provider: CloudProvider;
  quota: number;
  billing: number;
}

interface UsageStat {
  date: string;
  jobs: number;
  computeHours: number;
  cost: number;
}

const PAGE_SIZE = 10;

export const ApiCloudPanel: React.FC = () => {
  // Use i18n if available, fallback otherwise
  let t: (key: string, opts?: any) => string = fallbackT;
  try {
    // @ts-ignore
    const { useTranslation } = require('react-i18next');
    t = useTranslation().t || fallbackT;
  } catch {}
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [filteredKeys, setFilteredKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<{ provider?: CloudProvider; revoked?: boolean }>({});
  const [sort, setSort] = useState<string>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState<number>(1);
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [usageStats, setUsageStats] = useState<UsageStat[]>([]);
  const [refreshInterval, setRefreshInterval] = useState<number>(10000);
  const [rateLimitTime, setRateLimitTime] = useState<number>(0);

  // Fetch API keys from backend
  const fetchApiKeys = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/apikeys', {
        timeout: 5000,
      });
      setApiKeys(response.data);
    } catch (err: any) {
      setError(t('apiCloudPanel.fetchError', { message: err.message }));
    } finally {
      setLoading(false);
    }
  }, [t]);

  // Fetch usage stats from backend
  const fetchUsageStats = useCallback(async () => {
    try {
      const response = await axios.get('/api/apikeys/usage', {
        timeout: 5000,
      });
      setUsageStats(response.data);
    } catch (err: any) {
      setError(t('apiCloudPanel.usageError', { message: err.message }));
    }
  }, [t]);

  // Polling for API keys and usage stats
  useEffect(() => {
    fetchApiKeys();
    fetchUsageStats();
    const interval = setInterval(() => {
      fetchApiKeys();
      fetchUsageStats();
    }, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchApiKeys, fetchUsageStats, refreshInterval]);

  // Filtering and sorting logic
  useEffect(() => {
    let list = [...apiKeys];
    if (search) {
      list = list.filter(key =>
        key.name.toLowerCase().includes(search.toLowerCase()) ||
        key.key.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filter.provider) {
      list = list.filter(key => key.provider === filter.provider);
    }
    if (filter.revoked !== undefined) {
      list = list.filter(key => key.revoked === filter.revoked);
    }
    list.sort((a, b) => {
      if (sort === 'createdAt') {
        return sortDir === 'asc' ? a.createdAt - b.createdAt : b.createdAt - a.createdAt;
      }
      if (sort === 'usage') {
        return sortDir === 'asc' ? a.usage - b.usage : b.usage - a.usage;
      }
      if (sort === 'billing') {
        return sortDir === 'asc' ? a.billing - b.billing : b.billing - a.billing;
      }
      return 0;
    });
    setFilteredKeys(list);
  }, [apiKeys, search, filter, sort, sortDir]);

  // Pagination
  const paginatedKeys = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredKeys.slice(start, start + PAGE_SIZE);
  }, [filteredKeys, page]);

  // Debounced search
  const handleSearchChange = useMemo(() => debounce((val: string) => setSearch(val), 300), []);

  // API key actions
  const handleKeyAction = async (action: string, key: ApiKey) => {
    setLoading(true);
    setError(null);
    try {
      await axios.post('/api/apikeys/action', {
        action,
        keyId: key.id,
      });
      fetchApiKeys();
    } catch (err: any) {
      setError(t('apiCloudPanel.keyActionError', { message: err.message }));
    } finally {
      setLoading(false);
    }
  };

  // Security: rate limiting for key actions
  const handleRateLimitedKeyAction = (action: string, key: ApiKey) => {
    const now = Date.now();
    if (now - rateLimitTime < 2000) {
      setError(t('apiCloudPanel.rateLimit'));
      return;
    }
    setRateLimitTime(now);
    handleKeyAction(action, key);
  };

  // Render
  return (
    <div className="api-cloud-panel" aria-label={t('aria.apiCloudPanel')}>
  <h2>{fallbackT('apiCloudPanel.title')}</h2>
      <div className="api-key-controls">
        <input
          type="text"
          value={search}
          onChange={e => handleSearchChange(e.target.value)}
          placeholder={fallbackT('apiCloudPanel.searchPlaceholder')}
          style={{ marginRight: 8 }}
        />
        <select value={filter.provider || ''} onChange={e => setFilter({ ...filter, provider: e.target.value as CloudProvider })}>
          <option value="">All Providers</option>
          <option value="AWS">AWS</option>
          <option value="Azure">Azure</option>
          <option value="GoogleCloud">Google Cloud</option>
          <option value="Custom">Custom</option>
        </select>
        <select value={filter.revoked === undefined ? '' : filter.revoked ? 'revoked' : 'active'} onChange={e => setFilter({ ...filter, revoked: e.target.value === 'revoked' ? true : e.target.value === 'active' ? false : undefined })}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="revoked">Revoked</option>
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="createdAt">Created</option>
          <option value="usage">Usage</option>
          <option value="billing">Billing</option>
        </select>
        <select value={sortDir} onChange={e => setSortDir(e.target.value as 'asc' | 'desc')}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
      {loading ? (
        <div style={{ textAlign: 'center', padding: 24 }}><span>Loading...</span></div>
      ) : (
        <>
          <ul className="api-key-list" role="list">
            {paginatedKeys.length === 0 ? (
              <li>{fallbackT('apiCloudPanel.noKeys')}</li>
            ) : (
              paginatedKeys.map(key => (
                <li key={key.id} className="api-key-item" role="listitem" tabIndex={0} aria-label={key.name}>
                  <div className="api-key-meta">
                    <Tooltip title={key.key}>
                      <span><strong>{key.name}</strong> ({key.provider})</span>
                    </Tooltip>
                    <span className="api-key-status">{key.revoked ? t('apiCloudPanel.revoked') : t('apiCloudPanel.active')}</span>
                    <span className="api-key-usage">{t('apiCloudPanel.usage')}: {key.usage}</span>
                    <span className="api-key-billing">{t('apiCloudPanel.billing')}: ${key.billing.toFixed(2)}</span>
                    <span className="api-key-quota">{t('apiCloudPanel.quota')}: {key.quota}</span>
                    <span className="api-key-created">{t('apiCloudPanel.createdAt')}: {new Date(key.createdAt).toLocaleString()}</span>
                    {key.lastUsedAt && <span className="api-key-lastused">{t('apiCloudPanel.lastUsedAt')}: {new Date(key.lastUsedAt).toLocaleString()}</span>}
                  </div>
                  <div className="api-key-actions">
                    <button onClick={() => { setSelectedKey(key); setShowKeyModal(true); }}>{t('apiCloudPanel.details')}</button>
                    <button onClick={() => handleRateLimitedKeyAction('rotate', key)}>{t('apiCloudPanel.rotate')}</button>
                    <button onClick={() => handleRateLimitedKeyAction('revoke', key)}>{t('apiCloudPanel.revoke')}</button>
                  </div>
                </li>
              ))
            )}
          </ul>
          <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>{fallbackT('pagination.prev')}</button>
            <span>{fallbackT('pagination.page')} {page} {fallbackT('pagination.of')} {Math.ceil(filteredKeys.length / PAGE_SIZE)}</span>
            <button disabled={page === Math.ceil(filteredKeys.length / PAGE_SIZE)} onClick={() => setPage(page + 1)}>{fallbackT('pagination.next')}</button>
          </div>
        </>
      )}
      <div className="usage-analytics">
        <h3>{fallbackT('apiCloudPanel.usageAnalytics')}</h3>
        {usageStats.length === 0 ? (
          <p>{fallbackT('apiCloudPanel.noUsage')}</p>
        ) : (
          <table className="usage-table">
            <thead>
              <tr>
                <th>{t('apiCloudPanel.date')}</th>
                <th>{t('apiCloudPanel.jobs')}</th>
                <th>{t('apiCloudPanel.computeHours')}</th>
                <th>{t('apiCloudPanel.cost')}</th>
              </tr>
            </thead>
            <tbody>
              {usageStats.map(stat => (
                <tr key={stat.date}>
                  <td>{stat.date}</td>
                  <td>{stat.jobs}</td>
                  <td>{stat.computeHours}</td>
                  <td>${stat.cost.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showKeyModal && selectedKey && (
        <div className="key-modal" tabIndex={-1} aria-modal="true" role="dialog" style={{ background: '#fff', border: '1px solid #ccc', padding: 24, position: 'fixed', top: '20%', left: '50%', transform: 'translate(-50%, 0)', zIndex: 1000, minWidth: 400 }}>
          <h3>{fallbackT('apiCloudPanel.keyDetails')}</h3>
          <div className="key-details">
            <span><strong>{selectedKey.name}</strong> ({selectedKey.provider})</span>
            <span>{fallbackT('apiCloudPanel.status')}: {selectedKey.revoked ? fallbackT('apiCloudPanel.revoked') : fallbackT('apiCloudPanel.active')}</span>
            <span>{fallbackT('apiCloudPanel.usage')}: {selectedKey.usage}</span>
            <span>{fallbackT('apiCloudPanel.billing')}: ${selectedKey.billing.toFixed(2)}</span>
            <span>{fallbackT('apiCloudPanel.quota')}: {selectedKey.quota}</span>
            <span>{fallbackT('apiCloudPanel.createdAt')}: {new Date(selectedKey.createdAt).toLocaleString()}</span>
            {selectedKey.lastUsedAt && <span>{fallbackT('apiCloudPanel.lastUsedAt')}: {new Date(selectedKey.lastUsedAt).toLocaleString()}</span>}
            <span>{fallbackT('apiCloudPanel.key')}: {selectedKey.key}</span>
          </div>
          <button onClick={() => setShowKeyModal(false)}>{fallbackT('apiCloudPanel.close')}</button>
        </div>
      )}
    </div>
  );
};

export default ApiCloudPanel;
