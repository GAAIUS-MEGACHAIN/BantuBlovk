import React from 'react';

interface ErrorBannerProps {
  error: string | null;
  onClose: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ error, onClose }) => {
  if (!error) return null;
  return (
    <div className="error-banner" style={{ background: '#fdd', color: '#900', padding: 8, marginBottom: 12 }}>
      <span>{error}</span>
      <button style={{ marginLeft: 12 }} onClick={onClose}>Dismiss</button>
    </div>
  );
};

export default ErrorBanner;
