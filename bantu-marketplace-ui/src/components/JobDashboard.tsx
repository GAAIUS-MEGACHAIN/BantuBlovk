
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import axios from 'axios';
import { debounce } from 'lodash';
import { Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useWebSocket } from '../hooks/useWebSocket';
import { formatCurrency } from '../utils/formatters';
import { Hardware } from '../types/hardware';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorBanner } from './ErrorBanner';

interface Job {
  id: string;
  hardware: Hardware;
  userId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'disputed';
  startedAt: number;
  endedAt?: number;
  cost: number;
  performance: number;
  slaCompliant: boolean;
  logs: string[];
  disputeReason?: string;
}

interface JobDashboardProps {
  userId: string;
  isAdmin?: boolean;
}

const PAGE_SIZE = 20;

export const JobDashboard: React.FC<JobDashboardProps> = ({ userId, isAdmin = false }) => {
  const { t } = useTranslation();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<{ status?: string; sla?: boolean }>({});
  const [sort, setSort] = useState<string>('startedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState<number>(1);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showJobModal, setShowJobModal] = useState<boolean>(false);
  const [refreshInterval, setRefreshInterval] = useState<number>(10000);
  const ws = useWebSocket('/ws/jobs');

  // Fetch jobs from backend
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/jobs', {
        params: { userId },
        timeout: 5000,
      });
      setJobs(response.data);
    } catch (err: any) {
      setError(t('error.fetchJobs', { message: err.message }));
    } finally {
      setLoading(false);
    }
  }, [userId, t]);

  // Real-time updates via WebSocket
  useEffect(() => {
    if (!ws) return;
    ws.on('job_update', (data: Job[]) => {
      setJobs(data);
    });
    ws.on('error', (err: any) => {
      setError(t('error.websocket', { message: err.message }));
    });
    return () => {
      ws.off('job_update');
      ws.off('error');
    };
  }, [ws, t]);

  // Polling fallback for jobs
  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchJobs, refreshInterval]);

  // Filtering and sorting logic
  useEffect(() => {
    let list = [...jobs];
    if (search) {
      list = list.filter(job =>
        job.hardware.name.toLowerCase().includes(search.toLowerCase()) ||
        job.hardware.type.toLowerCase().includes(search.toLowerCase()) ||
        job.id.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filter.status) {
      list = list.filter(job => job.status === filter.status);
    }
    if (filter.sla !== undefined) {
      list = list.filter(job => job.slaCompliant === filter.sla);
    }
    list.sort((a, b) => {
      if (sort === 'startedAt') {
        return sortDir === 'asc' ? a.startedAt - b.startedAt : b.startedAt - a.startedAt;
      }
      if (sort === 'cost') {
        return sortDir === 'asc' ? a.cost - b.cost : b.cost - a.cost;
      }
      if (sort === 'performance') {
        return sortDir === 'asc' ? a.performance - b.performance : b.performance - a.performance;
      }
      return 0;
    });
    setFilteredJobs(list);
  }, [jobs, search, filter, sort, sortDir]);

  // Pagination
  const paginatedJobs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredJobs.slice(start, start + PAGE_SIZE);
  }, [filteredJobs, page]);

  // Debounced search
  const handleSearchChange = useMemo(() => debounce((val: string) => setSearch(val), 300), []);

  // Job actions
  const handleJobAction = async (action: string, job: Job) => {
    setLoading(true);
    setError(null);
    try {
      await axios.post('/api/admin/job-action', {
        action,
        jobId: job.id,
        userId,
      });
      fetchJobs();
    } catch (err: any) {
      setError(t('error.jobAction', { message: err.message }));
    } finally {
      setLoading(false);
    }
  };

  // Accessibility: keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setPage(p => Math.min(p + 1, Math.ceil(filteredJobs.length / PAGE_SIZE)));
      if (e.key === 'ArrowLeft') setPage(p => Math.max(p - 1, 1));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredJobs.length]);

  // Security: rate limiting for job actions
  const [lastJobActionTime, setLastJobActionTime] = useState<number>(0);
  const handleRateLimitedJobAction = (action: string, job: Job) => {
    const now = Date.now();
    if (now - lastJobActionTime < 2000) {
      setError(t('error.rateLimit'));
      return;
    }
    setLastJobActionTime(now);
    handleJobAction(action, job);
  };

  // Render
  return (
    <div className="job-dashboard" aria-label={t('aria.jobDashboard')}>
      <h2>{t('jobDashboard.title')}</h2>
      <ErrorBanner error={error} onClose={() => setError(null)} />
      <div className="job-controls">
        <input
          type="text"
          value={search}
          onChange={e => handleSearchChange(e.target.value)}
          placeholder={t('jobDashboard.searchPlaceholder')}
          style={{ marginRight: 8 }}
        />
        <select value={filter.status || ''} onChange={e => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="disputed">Disputed</option>
        </select>
        <select value={filter.sla === undefined ? '' : filter.sla ? 'compliant' : 'noncompliant'} onChange={e => setFilter({ ...filter, sla: e.target.value === 'compliant' ? true : e.target.value === 'noncompliant' ? false : undefined })}>
          <option value="">All SLA</option>
          <option value="compliant">SLA Compliant</option>
          <option value="noncompliant">SLA Noncompliant</option>
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="startedAt">Start Time</option>
          <option value="cost">Cost</option>
          <option value="performance">Performance</option>
        </select>
        <select value={sortDir} onChange={e => setSortDir(e.target.value as 'asc' | 'desc')}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <ul className="job-list" role="list">
            {paginatedJobs.length === 0 ? (
              <li>{t('jobDashboard.noJobs')}</li>
            ) : (
              paginatedJobs.map(job => (
                <li key={job.id} className="job-item" role="listitem" tabIndex={0} aria-label={job.hardware.name}>
                  <div className="job-meta">
                    <Tooltip title={job.hardware.description || ''}>
                      <span>
                        <strong>{job.hardware.name}</strong> ({job.hardware.type})
                      </span>
                    </Tooltip>
                    <span className="job-status">{t(`jobDashboard.status.${job.status}`)}</span>
                    <span className="job-cost">{t('jobDashboard.cost')}: {formatCurrency(job.cost)}</span>
                    <span className="job-performance">{t('jobDashboard.performance')}: {job.performance}</span>
                    <span className="job-sla">{t('jobDashboard.sla')}: {job.slaCompliant ? t('jobDashboard.slaCompliant') : t('jobDashboard.slaNoncompliant')}</span>
                    <span className="job-started">{t('jobDashboard.startedAt')}: {new Date(job.startedAt).toLocaleString()}</span>
                    {job.endedAt && <span className="job-ended">{t('jobDashboard.endedAt')}: {new Date(job.endedAt).toLocaleString()}</span>}
                  </div>
                  <div className="job-actions">
                    <button onClick={() => { setSelectedJob(job); setShowJobModal(true); }}>{t('jobDashboard.details')}</button>
                    {isAdmin && (
                      <>
                        <button onClick={() => handleRateLimitedJobAction('force_stop', job)}>{t('jobDashboard.forceStop')}</button>
                        <button onClick={() => handleRateLimitedJobAction('restart', job)}>{t('jobDashboard.restart')}</button>
                        <button onClick={() => handleRateLimitedJobAction('dispute', job)}>{t('jobDashboard.dispute')}</button>
                      </>
                    )}
                  </div>
                </li>
              ))
            )}
          </ul>
          <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>{t('pagination.prev')}</button>
            <span>{t('pagination.page')} {page} {t('pagination.of')} {Math.ceil(filteredJobs.length / PAGE_SIZE)}</span>
            <button disabled={page === Math.ceil(filteredJobs.length / PAGE_SIZE)} onClick={() => setPage(page + 1)}>{t('pagination.next')}</button>
          </div>
        </>
      )}
      {showJobModal && selectedJob && (
        <div className="job-modal" tabIndex={-1} aria-modal="true" role="dialog" style={{ background: '#fff', border: '1px solid #ccc', padding: 24, position: 'fixed', top: '20%', left: '50%', transform: 'translate(-50%, 0)', zIndex: 1000, minWidth: 400 }}>
          <h3>{t('jobDashboard.jobDetails')}</h3>
          <ErrorBanner error={error} onClose={() => setError(null)} />
          <div className="job-details">
            <span><strong>{selectedJob.hardware.name}</strong> ({selectedJob.hardware.type})</span>
            <span>{t('jobDashboard.status')}: {t(`jobDashboard.status.${selectedJob.status}`)}</span>
            <span>{t('jobDashboard.cost')}: {formatCurrency(selectedJob.cost)}</span>
            <span>{t('jobDashboard.performance')}: {selectedJob.performance}</span>
            <span>{t('jobDashboard.sla')}: {selectedJob.slaCompliant ? t('jobDashboard.slaCompliant') : t('jobDashboard.slaNoncompliant')}</span>
            <span>{t('jobDashboard.startedAt')}: {new Date(selectedJob.startedAt).toLocaleString()}</span>
            {selectedJob.endedAt && <span>{t('jobDashboard.endedAt')}: {new Date(selectedJob.endedAt).toLocaleString()}</span>}
            <span>{t('jobDashboard.logs')}:</span>
            <ul className="job-logs">
              {selectedJob.logs.map((log, idx) => <li key={idx}>{log}</li>)}
            </ul>
            {selectedJob.disputeReason && <span>{t('jobDashboard.disputeReason')}: {selectedJob.disputeReason}</span>}
          </div>
          <button onClick={() => setShowJobModal(false)}>{t('jobDashboard.close')}</button>
        </div>
      )}
    </div>
  );
};

export default JobDashboard;
