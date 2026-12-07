import React, { useRef, useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Storage } from '../utils/storage';
import { CURRENCIES } from '../utils/helpers';
import {
  Moon,
  Sun,
  Coins,
  Download,
  Upload,
  RotateCcw,
  Smartphone,
  Check,
  Send
} from 'lucide-react';
import { TelegramService } from '../utils/telegram';

export default function Settings() {
  const {
    theme,
    toggleTheme,
    currency,
    setCurrency,
    resetAllData,
    monthlyMetrics
  } = useBudget();

  const fileInputRef = useRef(null);
  const [feedback, setFeedback] = useState({ msg: '', isError: false });

  // Telegram settings state
  const [tgConfig, setTgConfig] = useState(() => TelegramService.getConfig());
  const [tgToken, setTgToken] = useState(tgConfig.token);
  const [tgChatId, setTgChatId] = useState(tgConfig.chatId);
  const [tgAutoBackup, setTgAutoBackup] = useState(tgConfig.autoBackup);
  const [isTgLoading, setIsTgLoading] = useState(false);

  const showFeedback = (msg, isError = false) => {
    setFeedback({ msg, isError });
    setTimeout(() => setFeedback({ msg: '', isError: false }), isError ? 8000 : 4000);
  };

  const handleSaveTelegram = () => {
    TelegramService.saveConfig(tgToken, tgChatId, tgAutoBackup);
    showFeedback('Telegram credentials saved!', false);
  };

  const handleTestTelegram = async () => {
    if (!tgToken || !tgChatId) {
      showFeedback('Please enter both Bot Token and Chat ID.', true);
      return;
    }
    setIsTgLoading(true);
    TelegramService.saveConfig(tgToken, tgChatId, tgAutoBackup);
    const res = await TelegramService.testConnection(tgToken, tgChatId);
    setIsTgLoading(false);
    if (res.success) {
      showFeedback('Telegram bot linked! Check your Telegram chat.', false);
    } else {
      showFeedback(`Test failed: ${res.error}`, true);
    }
  };

  const handleSendTelegramBackup = async () => {
    if (!tgToken || !tgChatId) {
      showFeedback('Please enter both Bot Token and Chat ID.', true);
      return;
    }
    TelegramService.saveConfig(tgToken, tgChatId, tgAutoBackup);
    setIsTgLoading(true);
    const res = await TelegramService.sendBackup(monthlyMetrics, currency);
    setIsTgLoading(false);
    if (res.success) {
      showFeedback('Backup sent & auto-pinned in Telegram!', false);
    } else {
      showFeedback(`Backup failed: ${res.error}`, true);
    }
  };

  const handleRestoreTelegram = async () => {
    if (!tgToken || !tgChatId) {
      showFeedback('Please enter both Bot Token and Chat ID.', true);
      return;
    }
    if (window.confirm('Restore your latest backup from Telegram? This will update your transactions.')) {
      setIsTgLoading(true);
      TelegramService.saveConfig(tgToken, tgChatId, tgAutoBackup);
      const res = await TelegramService.fetchLatestBackup(tgToken, tgChatId);
      setIsTgLoading(false);
      if (res.success) {
        showFeedback('Restored from Telegram successfully! Refreshing...', false);
        setTimeout(() => window.location.reload(), 1200);
      } else {
        showFeedback(`Restore failed:\n${res.error}`, true);
      }
    }
  };

  const handleExportData = () => {
    const json = Storage.exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dinarek-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showFeedback('Data exported successfully!', false);
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        const res = Storage.importAllData(content);
        if (res.success) {
          showFeedback('Backup data restored successfully! Refreshing...', false);
          setTimeout(() => window.location.reload(), 1200);
        } else {
          showFeedback(`Import failed: ${res.error || 'Invalid JSON file'}`, true);
        }
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (window.confirm('Clear all transactions and reset budget limits to defaults?')) {
      resetAllData();
      showFeedback('All transactions cleared and limits reset.', false);
    }
  };

  return (
    <div className="page-settings app-container" style={{ paddingTop: '20px', paddingBottom: '40px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
          System Preferences
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Settings</h2>
      </div>

      {feedback.msg && (
        <div
          className="card"
          style={{
            background: feedback.isError ? 'var(--accent-red)' : 'var(--accent-green)',
            color: feedback.isError ? '#ffffff' : '#000000',
            fontWeight: 700,
            fontSize: '12px',
            lineHeight: 1.5,
            whiteSpace: 'pre-line',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            padding: '12px 16px',
            marginBottom: '16px'
          }}
        >
          {feedback.isError ? (
            <RotateCcw size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          ) : (
            <Check size={16} strokeWidth={3} style={{ flexShrink: 0, marginTop: '2px' }} />
          )}
          <div style={{ flex: 1 }}>{feedback.msg}</div>
        </div>
      )}

      {/* Currency Selector */}
      <div className="card">
        <div className="sh" style={{ marginBottom: '12px' }}>
          <Coins size={16} style={{ marginRight: '6px' }} /> Currency & Denomination
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
          Choose your primary accounting currency:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
          {CURRENCIES.map(c => (
            <button
              key={c.code}
              className={`btn btn-sm ${currency === c.code ? 'btn-green' : 'btn-outline'}`}
              onClick={() => {
                setCurrency(c.code);
                showFeedback(`Currency changed to ${c.name}`);
              }}
            >
              {c.code} ({c.symbol})
            </button>
          ))}
        </div>
      </div>

      {/* Theme Appearance */}
      <div className="card">
        <div className="sh" style={{ marginBottom: '12px' }}>
          {theme === 'dark' ? <Moon size={16} style={{ marginRight: '6px' }} /> : <Sun size={16} style={{ marginRight: '6px' }} />} Appearance
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '14px', textTransform: 'uppercase' }}>
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </div>
          </div>
          <button className="btn btn-sm btn-outline" onClick={toggleTheme}>
            Switch to {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>

      {/* Telegram Cloud Backup */}
      <div className="card">
        <div className="sh" style={{ marginBottom: '12px' }}>
          <Send size={16} style={{ marginRight: '6px' }} /> Telegram Cloud Sync
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
          Back up your spending ledger and get financial summaries directly in your private Telegram chat.
        </p>

        {/* Setup guide */}
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '10px 12px', marginBottom: '14px', fontSize: '11px', lineHeight: 1.6 }}>
          <strong>Quick Setup:</strong>
          <ol style={{ paddingLeft: '16px', marginTop: '4px' }}>
            <li>Message <strong>@BotFather</strong> on Telegram, send <code>/newbot</code> to get your <strong>Bot Token</strong>.</li>
            <li>Start your new bot, then message <strong>@userinfobot</strong> to get your numeric <strong>Chat ID</strong>.</li>
            <li>Paste them below and tap <strong>Test Link</strong>.</li>
            <li>Tap <strong>Send Backup</strong> to upload & auto-pin your ledger. Tap <strong>Restore from TG</strong> anytime (even on another phone/device) to instantly retrieve your data!</li>
          </ol>
        </div>

        <div className="form-group" style={{ marginBottom: '12px' }}>
          <label className="form-label">Telegram Bot Token</label>
          <input
            type="password"
            placeholder="e.g. 7123456789:AAH..."
            className="form-input"
            style={{ fontSize: '13px', padding: '10px 12px' }}
            value={tgToken}
            onChange={e => setTgToken(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ marginBottom: '14px' }}>
          <label className="form-label">Telegram Chat ID</label>
          <input
            type="text"
            placeholder="e.g. 123456789"
            className="form-input mono-num"
            style={{ fontSize: '13px', padding: '10px 12px' }}
            value={tgChatId}
            onChange={e => setTgChatId(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <input
            type="checkbox"
            id="tg-auto"
            checked={tgAutoBackup}
            onChange={e => setTgAutoBackup(e.target.checked)}
            style={{ width: '16px', height: '16px', accentColor: 'var(--accent-green)' }}
          />
          <label htmlFor="tg-auto" style={{ fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
            Auto-send backup report on every new transaction
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
          <button
            className="btn btn-sm btn-outline"
            onClick={handleSaveTelegram}
            disabled={isTgLoading}
          >
            Save Credentials
          </button>
          <button
            className="btn btn-sm btn-outline"
            onClick={handleTestTelegram}
            disabled={isTgLoading || !tgToken || !tgChatId}
          >
            {isTgLoading ? 'Testing...' : 'Test Link'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            className="btn btn-sm btn-green"
            onClick={handleSendTelegramBackup}
            disabled={isTgLoading || !tgToken || !tgChatId}
          >
            <Send size={14} /> Send Backup
          </button>
          <button
            className="btn btn-sm btn-outline"
            onClick={handleRestoreTelegram}
            disabled={isTgLoading || !tgToken || !tgChatId}
          >
            <Download size={14} /> Restore from TG
          </button>
        </div>
      </div>

      {/* Data Management: Backup / Restore / Clear */}
      <div className="card">
        <div className="sh" style={{ marginBottom: '12px' }}>
          Local Data Backup
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button className="btn btn-sm btn-outline" onClick={handleExportData} style={{ justifyContent: 'flex-start' }}>
            <Download size={16} /> Export File (JSON)
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json,application/json"
            style={{ display: 'none' }}
          />

          <button className="btn btn-sm btn-outline" onClick={handleImportClick} style={{ justifyContent: 'flex-start' }}>
            <Upload size={16} /> Restore from File (JSON)
          </button>

          <button
            className="btn btn-sm btn-outline"
            onClick={handleReset}
            style={{ justifyContent: 'flex-start', color: 'var(--accent-red)', borderColor: 'var(--accent-red)' }}
          >
            <RotateCcw size={16} /> Clear All Transactions
          </button>
        </div>
      </div>

      {/* Mobile App Install */}
      <div className="card">
        <div className="sh" style={{ marginBottom: '12px' }}>
          <Smartphone size={16} style={{ marginRight: '6px' }} /> Mobile App
        </div>
        <div style={{ fontSize: '12px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
          <strong>Install on your phone:</strong>
          <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
            <li><strong>iPhone (Safari):</strong> Tap Share → <em>Add to Home Screen</em>.</li>
            <li><strong>Android (Chrome):</strong> Tap 3 dots → <em>Install app</em>.</li>
          </ul>
        </div>
      </div>

      {/* Simple Footer */}
      <div style={{ textAlign: 'center', padding: '24px 0 8px', opacity: 0.7 }}>
        <img src="/DinarekLogo.png" alt="Dinarek" style={{ height: '28px', margin: '0 auto 4px', display: 'block' }} />
        <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1px', color: 'var(--text-muted)' }}>v1.0.0</div>
      </div>
    </div>
  );
}
