import React, { useState, useEffect } from 'react';

function App() {
  const [backendHealth, setBackendHealth] = useState({ status: 'checking...', service: 'backend' });
  const [aiHealth, setAiHealth] = useState({ status: 'checking...', service: 'ai-service' });

  useEffect(() => {
    // Basic connectivity check placeholders for health endpoints
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setBackendHealth(data))
      .catch(() => setBackendHealth({ status: 'configured (offline)', service: 'backend' }));

    fetch('http://localhost:8000/health')
      .then(res => res.json())
      .then(data => setAiHealth(data))
      .catch(() => setAiHealth({ status: 'configured (offline)', service: 'ai-service' }));
  }, []);

  return (
    <div className="app">
      <header className="header">
        <div className="container header-content">
          <div className="logo">
            <span>CivicAI</span>
          </div>
          <span className="badge badge-success">Phase 1 Initialized</span>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <h1>Smart Civic Issue Reporting & Resolution</h1>
          <p>
            AI-powered platform empowering citizens and local authorities to report, route, and resolve civic infrastructure issues seamlessly.
          </p>
        </section>

        <section className="grid">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Frontend Service</h3>
              <span className="badge">Vite + React</span>
            </div>
            <div className="card-body">
              <p><span className="status-indicator"></span>Status: Ready on port 5173</p>
              <p style={{ marginTop: '0.5rem' }}>Modular UI shell initialized with clean structure for Phase 2 components.</p>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Backend Service</h3>
              <span className="badge">Node.js + Express</span>
            </div>
            <div className="card-body">
              <p><span className="status-indicator"></span>Health Endpoint: <code>/health</code></p>
              <p style={{ marginTop: '0.5rem' }}>MongoDB connection module configured & express routes prepared.</p>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">AI Service</h3>
              <span className="badge">Python + FastAPI</span>
            </div>
            <div className="card-body">
              <p><span className="status-indicator"></span>Health Endpoint: <code>/health</code></p>
              <p style={{ marginTop: '0.5rem' }}>Independent microservice setup with CORS enabled on port 8000.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <p>CivicAI — Smart Governance Architecture (Phase 1 Baseline)</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
