import React, { useState, useEffect } from 'react';
import { useBudget } from '../context/BudgetContext';
import { DEFAULT_CATEGORIES, PAYMENT_ACCOUNTS } from '../utils/helpers';
import CategoryIcon from './CategoryIcon';
import AccountIcon from './AccountIcon';
import { X, Trash2, Check, ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';

export default function TransactionForm() {
  const {
    isModalOpen,
    closeAddModal,
    editingTx,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    currency,
    addRecurringBill
  } = useBudget();

  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [account, setAccount] = useState('cash');
  const [fromAccount, setFromAccount] = useState('bank');
  const [toAccount, setToAccount] = useState('cash');
  const [isRecurring, setIsRecurring] = useState(false);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');

  // Sync state when modal opens or editingTx changes
  useEffect(() => {
    if (editingTx?.id) {
      setType(editingTx.type || 'expense');
      setAmount(editingTx.amount ? String(editingTx.amount) : '');
      setCategory(editingTx.category || 'food');
      setAccount(editingTx.account || 'cash');
      setFromAccount(editingTx.fromAccount || editingTx.account || 'bank');
      setToAccount(editingTx.toAccount || (editingTx.account === 'bank' ? 'cash' : 'bank'));
      setIsRecurring(false);
      setNote(editingTx.note || '');
      setDate(editingTx.date || new Date().toISOString().split('T')[0]);
    } else if (editingTx?.type === 'transfer') {
      setType('transfer');
      setAmount('');
      setCategory('transfer');
      setAccount(editingTx.fromAccount || 'bank');
      setFromAccount(editingTx.fromAccount || 'bank');
      setToAccount(editingTx.toAccount || 'cash');
      setIsRecurring(false);
      setNote('');
      setDate(new Date().toISOString().split('T')[0]);
    } else {
      setType('expense');
      setAmount('');
      setCategory('food');
      setAccount('cash');
      setFromAccount('bank');
      setToAccount('cash');
      setIsRecurring(false);
      setNote('');
      setDate(new Date().toISOString().split('T')[0]);
    }
    setError('');
  }, [editingTx, isModalOpen]);

  // When type changes, adjust default category if current category doesn't match type
  const handleTypeChange = (newType) => {
    setType(newType);
    if (newType === 'transfer') {
      setCategory('transfer');
      if (fromAccount === toAccount) {
        const other = PAYMENT_ACCOUNTS.find(a => a.id !== fromAccount);
        if (other) setToAccount(other.id);
      }
    } else {
      const available = DEFAULT_CATEGORIES.filter(c => c.type === newType);
      if (!available.some(c => c.id === category)) {
        setCategory(available[0]?.id || '');
      }
    }
  };

  if (!isModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }

    if (type === 'transfer') {
      if (fromAccount === toAccount) {
        setError('Source and destination accounts must be different');
        return;
      }
      const fromName = PAYMENT_ACCOUNTS.find(a => a.id === fromAccount)?.name || fromAccount;
      const toName = PAYMENT_ACCOUNTS.find(a => a.id === toAccount)?.name || toAccount;

      const payload = {
        type: 'transfer',
        amount: parsedAmount,
        category: 'transfer',
        account: fromAccount,
        fromAccount,
        toAccount,
        note: note.trim() || `Transfer: ${fromName} → ${toName}`,
        date: date || new Date().toISOString().split('T')[0]
      };

      if (editingTx?.id) {
        updateTransaction(editingTx.id, payload);
      } else {
        addTransaction(payload);
      }
      closeAddModal();
      return;
    }

    if (!category) {
      setError('Please select a category');
      return;
    }

    const payload = {
      type,
      amount: parsedAmount,
      category,
      account,
      note: note.trim() || (type === 'income' ? 'Income' : 'Expense'),
      date: date || new Date().toISOString().split('T')[0]
    };

    if (editingTx?.id) {
      updateTransaction(editingTx.id, payload);
    } else {
      addTransaction(payload);
      if (isRecurring) {
        const dayNumber = parseInt((date || '').split('-')[2]) || 1;
        addRecurringBill({
          title: payload.note,
          amount: payload.amount,
          type: payload.type,
          category: payload.category,
          account: payload.account,
          dueDay: dayNumber
        });
      }
    }
    closeAddModal();
  };

  const handleDelete = () => {
    if (editingTx?.id && window.confirm('Are you sure you want to delete this transaction?')) {
      deleteTransaction(editingTx.id);
      closeAddModal();
    }
  };

  const filteredCategories = DEFAULT_CATEGORIES.filter(c => c.type === type);

  return (
    <div className="modal-overlay" onClick={closeAddModal}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            {editingTx?.id
              ? (type === 'transfer' ? 'Edit Transfer' : 'Edit Transaction')
              : (type === 'transfer' ? 'Transfer Funds' : 'Record Transaction')}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline btn-icon"
            onClick={closeAddModal}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
          {/* Type Toggle: Expense vs Income vs Transfer */}
          <div className="type-toggle">
            <button
              type="button"
              className={`type-toggle-btn ${type === 'expense' ? 'active-expense' : ''}`}
              onClick={() => handleTypeChange('expense')}
            >
              <ArrowDownLeft size={16} style={{ flexShrink: 0 }} />
              <span>Expense</span>
            </button>
            <button
              type="button"
              className={`type-toggle-btn ${type === 'income' ? 'active-income' : ''}`}
              onClick={() => handleTypeChange('income')}
            >
              <ArrowUpRight size={16} style={{ flexShrink: 0 }} />
              <span>Income</span>
            </button>
            <button
              type="button"
              className={`type-toggle-btn ${type === 'transfer' ? 'active-transfer' : ''}`}
              onClick={() => handleTypeChange('transfer')}
            >
              <ArrowLeftRight size={16} style={{ flexShrink: 0 }} />
              <span>Transfer</span>
            </button>
          </div>

          {error && (
            <div style={{ color: 'var(--accent-red)', fontSize: '12px', fontWeight: 800, marginBottom: '14px' }}>
              {error}
            </div>
          )}

          {/* Amount input */}
          <div className="form-group">
            <label className="form-label">
              Amount ({currency === 'TND' ? 'Tunisian Dinar / DT' : currency})
            </label>
            <input
              type="number"
              step="any"
              min="0"
              placeholder="0.000"
              className="form-input mono-num"
              style={{ fontSize: '24px', fontWeight: 800, width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}
              value={amount}
              onChange={e => setAmount(e.target.value)}
              autoFocus
              required
            />
          </div>

          {/* Category Picker (hidden for transfers) */}
          {type !== 'transfer' && (
            <div className="form-group">
              <label className="form-label">Select Category</label>
              <div className="category-grid">
                {filteredCategories.map(cat => (
                  <div
                    key={cat.id}
                    className={`category-choice ${category === cat.id ? 'selected' : ''}`}
                    onClick={() => setCategory(cat.id)}
                  >
                    <CategoryIcon categoryId={cat.id} size={20} />
                    <span style={{ fontSize: '10px', lineHeight: 1.2, wordBreak: 'break-word', overflowWrap: 'break-word', textAlign: 'center', width: '100%' }}>{cat.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transfer Accounts Selection */}
          {type === 'transfer' ? (
            <>
              {/* From (Source Account) */}
              <div className="form-group">
                <label className="form-label">From Account (Source)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', width: '100%', boxSizing: 'border-box' }}>
                  {PAYMENT_ACCOUNTS.map(acc => (
                    <button
                      type="button"
                      key={`from-${acc.id}`}
                      className="btn btn-sm"
                      style={{
                        background: fromAccount === acc.id ? 'var(--text-primary)' : 'transparent',
                        color: fromAccount === acc.id ? 'var(--bg-primary)' : 'var(--text-secondary)',
                        borderColor: fromAccount === acc.id ? 'var(--border-strong)' : 'var(--border-color)',
                        justifyContent: 'flex-start',
                        gap: '6px',
                        minWidth: 0,
                        overflow: 'hidden',
                        padding: '8px 8px',
                        boxSizing: 'border-box'
                      }}
                      onClick={() => {
                        setFromAccount(acc.id);
                        if (toAccount === acc.id) {
                          const other = PAYMENT_ACCOUNTS.find(a => a.id !== acc.id);
                          if (other) setToAccount(other.id);
                        }
                      }}
                    >
                      <span style={{ display: 'inline-flex', flexShrink: 0 }}>
                        <AccountIcon accountId={acc.id} size={14} />
                      </span>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, fontSize: '11px' }}>{acc.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* To (Destination Account) */}
              <div className="form-group">
                <label className="form-label">To Account (Destination)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', width: '100%', boxSizing: 'border-box' }}>
                  {PAYMENT_ACCOUNTS.map(acc => (
                    <button
                      type="button"
                      key={`to-${acc.id}`}
                      className="btn btn-sm"
                      style={{
                        background: toAccount === acc.id ? 'var(--accent-blue)' : 'transparent',
                        color: toAccount === acc.id ? '#000000' : 'var(--text-secondary)',
                        borderColor: toAccount === acc.id ? 'var(--accent-blue)' : 'var(--border-color)',
                        justifyContent: 'flex-start',
                        gap: '6px',
                        minWidth: 0,
                        overflow: 'hidden',
                        padding: '8px 8px',
                        boxSizing: 'border-box'
                      }}
                      onClick={() => {
                        setToAccount(acc.id);
                        if (fromAccount === acc.id) {
                          const other = PAYMENT_ACCOUNTS.find(a => a.id !== acc.id);
                          if (other) setFromAccount(other.id);
                        }
                      }}
                    >
                      <span style={{ display: 'inline-flex', flexShrink: 0 }}>
                        <AccountIcon accountId={acc.id} size={14} />
                      </span>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, fontSize: '11px' }}>{acc.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Standard Payment Account / Wallet for Expense / Income */
            <div className="form-group">
              <label className="form-label">Payment Account / Wallet</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', width: '100%', boxSizing: 'border-box' }}>
                {PAYMENT_ACCOUNTS.map(acc => (
                  <button
                    type="button"
                    key={acc.id}
                    className="btn btn-sm"
                    style={{
                      background: account === acc.id ? 'var(--text-primary)' : 'transparent',
                      color: account === acc.id ? 'var(--bg-primary)' : 'var(--text-secondary)',
                      borderColor: account === acc.id ? 'var(--border-strong)' : 'var(--border-color)',
                      justifyContent: 'flex-start',
                      gap: '6px',
                      minWidth: 0,
                      overflow: 'hidden',
                      padding: '8px 8px',
                      boxSizing: 'border-box'
                    }}
                    onClick={() => setAccount(acc.id)}
                  >
                    <span style={{ display: 'inline-flex', flexShrink: 0 }}>
                      <AccountIcon accountId={acc.id} size={14} />
                    </span>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, fontSize: '11px' }}>{acc.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Note / Description */}
          <div className="form-group">
            <label className="form-label">Note / Description</label>
            <input
              type="text"
              placeholder={type === 'transfer' ? 'e.g. ATM cash withdrawal, Move savings...' : 'e.g. Grocery shopping at Monoprix...'}
              className="form-input"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
          </div>

          {/* Date Picker */}
          <div className="form-group">
            <label className="form-label">Transaction Date</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>

          {/* Recurring bill checkbox (only for expense/income) */}
          {!editingTx?.id && type !== 'transfer' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', width: '100%', boxSizing: 'border-box' }}>
              <input
                type="checkbox"
                id="rec-check"
                checked={isRecurring}
                onChange={e => setIsRecurring(e.target.checked)}
                style={{ width: '16px', height: '16px', flexShrink: 0, accentColor: 'var(--accent-green)' }}
              />
              <label htmlFor="rec-check" style={{ fontSize: '12px', fontWeight: 700, cursor: 'pointer', flex: 1, minWidth: 0, lineHeight: 1.3 }}>
                Save as recurring monthly bill / subscription
              </label>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '24px', width: '100%', boxSizing: 'border-box' }}>
            {editingTx?.id && (
              <button
                type="button"
                className="btn btn-red"
                onClick={handleDelete}
                title="Delete this transaction"
                style={{ flexShrink: 0 }}
              >
                <Trash2 size={16} />
              </button>
            )}
            <button
              type="submit"
              className={`btn ${type === 'income' ? 'btn-green' : type === 'transfer' ? 'btn-blue' : 'btn-outline'}`}
              style={{ flex: 1, minWidth: 0, justifyContent: 'center' }}
            >
              <Check size={18} strokeWidth={3} style={{ flexShrink: 0 }} />
              <span>{editingTx?.id ? 'Update Entry' : type === 'transfer' ? 'Transfer Funds' : 'Save Entry'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
