
import React, { useState, useEffect, useCallback } from 'react';
// import PropTypes from 'prop-types';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useWallet } from '../hooks/useWallet';
import { formatCurrency } from '../utils/formatters';
import { Hardware } from '../types/hardware';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorBanner } from '../components/ErrorBanner';
import { Tooltip } from '@mui/material';

interface RentalModalProps {
  hardware: Hardware;
  userId: string;
  walletAddress: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const RentalModal: React.FC<RentalModalProps> = ({ hardware, userId, walletAddress, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState<'init' | 'pay' | 'processing' | 'success' | 'error' | 'sla' | 'admin' | 'dispute'>('init');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [slaAccepted, setSlaAccepted] = useState<boolean>(false);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'confirmed' | 'failed' | null>(null);
  const [adminAction, setAdminAction] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState<string>('');

  // SLA terms (example)
  const SLA_TERMS = t('rentalModal.slaTerms', {
    defaultValue: 'By renting this hardware, you agree to the SLA: 99.99% uptime, minimum performance guarantee, and compliance with platform rules. Disputes may be resolved by DAO governance.'
  });

  // Payment initiation
  const initiatePayment = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('/api/rental/initiate', {
        hardwareId: hardware.id,
        userId,
        walletAddress,
      });
      setTransactionId(response.data.transactionId);
      setStep('pay');
    } catch (err: any) {
      setError(t('error.initiatePayment', { message: err.message }));
      setStep('error');
    } finally {
      setLoading(false);
    }
  }, [hardware.id, userId, walletAddress, t]);

  // Payment confirmation
  const confirmPayment = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('/api/rental/confirm', {
        transactionId,
        userId,
      });
      setPaymentStatus(response.data.status);
      if (response.data.status === 'confirmed') {
        setStep('success');
        onSuccess();
      } else {
        setStep('error');
        setError(t('error.paymentFailed'));
      }
    } catch (err: any) {
      setError(t('error.confirmPayment', { message: err.message }));
      setStep('error');
    } finally {
      setLoading(false);
    }
  }, [transactionId, userId, t, onSuccess]);

  // SLA acceptance
  const handleSlaAccept = () => {
    setSlaAccepted(true);
    setStep('init');
  };

  // Admin actions
  const handleAdminAction = async (action: string) => {
    setLoading(true);
    setError(null);
    try {
      await axios.post('/api/admin/rental-action', {
        action,
        hardwareId: hardware.id,
        userId,
      });
      setAdminAction(action);
      setStep('admin');
    } catch (err: any) {
      setError(t('error.adminAction', { message: err.message }));
      setStep('error');
    } finally {
      setLoading(false);
    }
  };

  // Dispute initiation
  const handleDispute = async () => {
    setLoading(true);
    setError(null);
    try {
      await axios.post('/api/rental/dispute', {
        hardwareId: hardware.id,
        userId,
        reason: disputeReason,
      });
      setStep('dispute');
    } catch (err: any) {
      setError(t('error.dispute', { message: err.message }));
      setStep('error');
    } finally {
      setLoading(false);
    }
  };

  // Accessibility: focus trap
  // Accessibility: focus trap (no-op for now)
  useEffect(() => {
    // Optionally implement focus management here
  }, [step]);

  // Security: rate limiting for payment
  const [lastPaymentTime, setLastPaymentTime] = useState<number>(0);
  const handleRateLimitedPayment = () => {
    const now = Date.now();
    if (now - lastPaymentTime < 2000) {
      setError(t('error.rateLimit'));
      return;
    }
    setLastPaymentTime(now);
    confirmPayment();
  };

  // Render
  if (!hardware) return null;
  return (
    <div
      className="modal rental-modal"
      tabIndex={-1}
      aria-modal="true"
      role="dialog"
      style={{ background: '#fff', border: '1px solid #ccc', padding: 24, position: 'fixed', top: '20%', left: '50%', transform: 'translate(-50%, 0)', zIndex: 1000, minWidth: 400 }}
    >
      <h2>{t('rentalModal.title')}</h2>
      <ErrorBanner error={error} onClose={() => setError(null)} />
      <div className="hardware-details">
        <Tooltip title={hardware.description || ''}>
          <span><strong>{hardware.name}</strong> ({hardware.type})</span>
        </Tooltip>
        <span>{t('rentalModal.price')}: {formatCurrency(hardware.price)}/hr</span>
        <span>{t('rentalModal.status')}: {hardware.status}</span>
        <span>{t('rentalModal.provider')}: {hardware.provider}</span>
        <span>{t('rentalModal.location')}: {hardware.location}</span>
        <span>{t('rentalModal.benchmark')}: {hardware.benchmark}</span>
        <span>{t('rentalModal.vram')}: {hardware.vram}GB</span>
        <span>{t('rentalModal.cores')}: {hardware.cores}</span>
      </div>
      {step === 'init' && !slaAccepted && (
        <div className="sla-terms">
          <p>{SLA_TERMS}</p>
          <button onClick={handleSlaAccept}>{t('rentalModal.acceptSla')}</button>
          <button onClick={onClose}>{t('rentalModal.cancel')}</button>
        </div>
      )}
      {step === 'init' && slaAccepted && (
        <div className="rental-actions">
          <button onClick={initiatePayment} disabled={loading}>{t('rentalModal.confirmRental')}</button>
          <button onClick={onClose}>{t('rentalModal.cancel')}</button>
        </div>
      )}
      {step === 'pay' && (
        <div className="payment-actions">
          <p>{t('rentalModal.paymentPrompt')}</p>
          <button onClick={handleRateLimitedPayment} disabled={loading}>{t('rentalModal.payNow')}</button>
          <button onClick={onClose}>{t('rentalModal.cancel')}</button>
        </div>
      )}
      {step === 'processing' && <LoadingSpinner />}
      {step === 'success' && (
        <div className="success-message">
          <p>{t('rentalModal.success')}</p>
          <button onClick={onClose}>{t('rentalModal.close')}</button>
        </div>
      )}
      {step === 'error' && (
        <div className="error-message">
          <p>{t('rentalModal.error')}</p>
          <button onClick={onClose}>{t('rentalModal.close')}</button>
        </div>
      )}
      {step === 'admin' && (
        <div className="admin-actions">
          <p>{t('rentalModal.adminAction', { action: adminAction })}</p>
          <button onClick={onClose}>{t('rentalModal.close')}</button>
        </div>
      )}
      {step === 'dispute' && (
        <div className="dispute-message">
          <p>{t('rentalModal.disputeSuccess')}</p>
          <button onClick={onClose}>{t('rentalModal.close')}</button>
        </div>
      )}
      <div className="extra-controls">
        <button onClick={() => setStep('admin')}>{t('rentalModal.admin')}</button>
        <button onClick={() => setStep('sla')}>{t('rentalModal.sla')}</button>
        <button onClick={() => setStep('dispute')}>{t('rentalModal.dispute')}</button>
      </div>
      {step === 'sla' && (
        <div className="sla-details">
          <p>{SLA_TERMS}</p>
          <button onClick={() => setStep('init')}>{t('rentalModal.back')}</button>
        </div>
      )}
      {step === 'admin' && (
        <div className="admin-panel">
          <button onClick={() => handleAdminAction('force_release')}>{t('rentalModal.forceRelease')}</button>
          <button onClick={() => handleAdminAction('maintenance')}>{t('rentalModal.maintenance')}</button>
          <button onClick={() => setStep('init')}>{t('rentalModal.back')}</button>
        </div>
      )}
      {step === 'dispute' && (
        <div className="dispute-panel">
          <input
            type="text"
            value={disputeReason}
            onChange={e => setDisputeReason(e.target.value)}
            placeholder={t('rentalModal.disputeReason')}
            aria-label={t('rentalModal.disputeReason')}
          />
          <button onClick={handleDispute}>{t('rentalModal.submitDispute')}</button>
          <button onClick={() => setStep('init')}>{t('rentalModal.back')}</button>
        </div>
      )}
    </div>
  );
};



export default RentalModal;
