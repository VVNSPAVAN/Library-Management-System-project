import React from 'react';

export default function Navbar({ currentTab, setCurrentTab, onOpenConfig, apiBaseUrl }) {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'books', label: 'Books' },
    { id: 'borrowers', label: 'Borrowers (Students)' },
    { id: 'records', label: 'Borrow Records' },
  ];

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        <div className="navbar-brand">
          <div className="brand-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path>
              <path d="M6 2v20"></path>
              <path d="M10 7h6"></path>
              <path d="M10 11h6"></path>
            </svg>
          </div>
          <div>
            <h1 className="brand-title">Library Desk</h1>
            <span className="brand-subtitle">Librarian Management Portal</span>
          </div>
        </div>

        <nav className="navbar-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab-btn ${currentTab === tab.id ? 'active' : ''}`}
              onClick={() => setCurrentTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <button
            className="api-config-btn"
            onClick={onOpenConfig}
            title="Configure Backend API Server URL"
          >
            <span className="status-indicator"></span>
            <span className="api-url-text">Backend API</span>
          </button>
        </div>
      </div>
    </header>
  );
}
