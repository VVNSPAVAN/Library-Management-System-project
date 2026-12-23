import React, { useState, useEffect } from 'react';
import { getApiBaseUrl, setApiBaseUrl } from '../services/api';

export default function ApiConfigModal({ isOpen, onClose, onUpdated }) {
  const [url, setUrl] = useState(getApiBaseUrl());

  useEffect(() => {
    if (isOpen) {
      setUrl(getApiBaseUrl());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const updated = setApiBaseUrl(url.trim());
    if (onUpdated) onUpdated(updated);
    onClose();
  };

  const handlePreset = (presetUrl) => {
    setUrl(presetUrl);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Backend API Configuration</h3>
          <button className="modal-close-btn" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSave}>
          <div className="modal-body">
            <p className="modal-desc">
              Set the base URL for the backend API server. All requests for books, borrowers, and borrow-records will be routed to this host.
            </p>
            <div className="form-group">
              <label>API Base URL</label>
              <input
                type="text"
                className="form-control"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Leave blank for Relative (Proxy) or enter http://localhost:8080"
              />
            </div>
            <div className="presets-group">
              <span className="presets-label">Quick Switch:</span>
              <button type="button" className="chip-btn" onClick={() => handlePreset('http://localhost:5000')}>localhost:5000</button>
              <button type="button" className="chip-btn" onClick={() => handlePreset('http://localhost:8080')}>localhost:8080</button>
              <button type="button" className="chip-btn" onClick={() => handlePreset('http://localhost:3000')}>localhost:3000</button>
              <button type="button" className="chip-btn" onClick={() => handlePreset('')}>Relative (Proxy)</button>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save & Apply</button>
          </div>
        </form>
      </div>
    </div>
  );
}
