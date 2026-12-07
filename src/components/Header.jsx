import React from 'react';
import { Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="app-header">
      <div className="header-brand">
        <Link to="/" style={{ display: 'flex', alignItems: 'center' }}>
          <img src="/DinarekLogo.png" alt="Dinarek" className="header-logo" />
        </Link>
      </div>

      <div className="header-actions">
        <Link
          to="/settings"
          className="header-btn-ghost"
          title="App Settings"
          aria-label="Settings"
        >
          <Settings size={18} />
        </Link>
      </div>
    </header>
  );
}

