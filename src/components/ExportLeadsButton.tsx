import React from 'react'

export const ExportLeadsButton: React.FC = () => {
  return (
    <div style={{ margin: '0 20px 16px' }}>
      <a
        href="/api/leads/export"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 14px',
          borderRadius: 'var(--style-radius-s, 6px)',
          background: 'var(--theme-elevation-100)',
          border: '1px solid var(--theme-elevation-150)',
          color: 'var(--theme-text)',
          fontSize: 13,
          fontWeight: 600,
          textDecoration: 'none',
        }}
      >
        Download all leads (CSV)
      </a>
    </div>
  )
}
