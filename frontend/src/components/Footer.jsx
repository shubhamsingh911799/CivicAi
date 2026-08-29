import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <p style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
          CivicAI — Smart Civic Issue Reporting Platform
        </p>
        <p style={{ color: 'var(--text-subtle)', fontSize: '0.825rem' }}>
          SIH Problem Statement PS 18 • Smart Governance Baseline (Phase 2 Frontend Foundation)
        </p>
      </div>
    </footer>
  );
};

export default Footer;
