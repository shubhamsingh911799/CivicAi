import React from 'react';

export const LoadingSkeleton = ({ count = 3, height = '120px' }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton" style={{ height, width: '100%' }} />
      ))}
    </div>
  );
};

export const EmptyState = ({
  icon = '📋',
  title = 'No records found',
  description = 'There are no active complaints or data items available right now.',
  actionLabel = '',
  onAction = null
}) => {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', margin: '1rem 0' }}>
      <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{icon}</div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '420px', margin: '0 auto 1.5rem auto' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export const ErrorAlert = ({
  message = 'An unexpected error occurred while loading data.',
  onRetry = null
}) => {
  return (
    <div style={{
      padding: '1rem 1.25rem',
      borderRadius: 'var(--radius-lg)',
      background: 'rgba(244, 63, 94, 0.1)',
      border: '1px solid rgba(244, 63, 94, 0.3)',
      color: 'var(--accent-rose)',
      fontSize: '0.9rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      margin: '1rem 0'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span>⚠️</span>
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          className="btn btn-secondary"
          style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.4)' }}
          onClick={onRetry}
        >
          Retry
        </button>
      )}
    </div>
  );
};
