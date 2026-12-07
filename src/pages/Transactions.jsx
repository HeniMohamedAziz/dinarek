import React, { useState, useMemo } from 'react';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency, DEFAULT_CATEGORIES, PAYMENT_ACCOUNTS } from '../utils/helpers';
import TransactionItem from '../components/TransactionItem';
import EmptyState from '../components/EmptyState';
import MonthNavigator from '../components/MonthNavigator';
import { Search, Filter, Plus, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Wallet } from 'lucide-react';

export default function Transactions() {
  const { transactions, openAddModal, currency, selectedMonth } = useBudget();

  const [filterType, setFilterType] = useState('all'); // 'all' | 'expense' | 'income' | 'transfer'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedAccount, setSelectedAccount] = useState('all');
  const [filterByMonth, setFilterByMonth] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter transactions
  const filteredList = useMemo(() => {
    return transactions.filter(tx => {
      // Month match
      if (filterByMonth && tx.date && !tx.date.startsWith(selectedMonth)) {
        return false;
      }
      // Type match
      if (filterType !== 'all' && tx.type !== filterType) {
        return false;
      }
      // Account match (for transfers, matches either source or destination)
      if (selectedAccount !== 'all') {
        if (tx.type === 'transfer') {
          const from = tx.fromAccount || tx.account;
          const to = tx.toAccount;
          if (from !== selectedAccount && to !== selectedAccount) {
            return false;
          }
        } else if ((tx.account || 'cash') !== selectedAccount) {
          return false;
        }
      }
      // Category match
      if (selectedCategory !== 'all' && tx.category !== selectedCategory) {
        return false;
      }
      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const noteMatch = (tx.note || '').toLowerCase().includes(q);
        const cat = DEFAULT_CATEGORIES.find(c => c.id === tx.category);
        const catMatch = (cat?.name || '').toLowerCase().includes(q);
        return noteMatch || catMatch;
      }
      return true;
    });
  }, [transactions, selectedMonth, filterByMonth, filterType, selectedAccount, selectedCategory, searchQuery]);

  // Aggregate totals for the filtered set
  const { totalIn, totalOut, totalTransferred } = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    let totalTransferred = 0;
    filteredList.forEach(tx => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') totalIn += amt;
      else if (tx.type === 'expense') totalOut += amt;
      else if (tx.type === 'transfer') totalTransferred += amt;
    });
    return { totalIn, totalOut, totalTransferred };
  }, [filteredList]);

  return (
    <div className="page-transactions app-container" style={{ paddingTop: '20px' }}>
      {/* Month Navigator */}
      <MonthNavigator />

      {/* Header & Quick Add */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
            Cashflow Ledger
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Transactions</h2>
        </div>
        <button className="btn btn-sm btn-green" onClick={() => openAddModal()}>
          <Plus size={16} strokeWidth={3} /> Add Entry
        </button>
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', marginBottom: '14px' }}>
        <input
          type="text"
          placeholder="Search by description or category..."
          className="form-input"
          style={{ paddingLeft: '42px' }}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        <Search
          size={18}
          style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
        />
      </div>

      {/* Filter Tabs (All / Expense / Income / Transfer) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '14px', width: '100%' }}>
        <button
          className={`btn btn-sm ${filterType === 'all' ? 'btn-outline' : ''}`}
          style={{
            background: filterType === 'all' ? 'var(--text-primary)' : 'transparent',
            color: filterType === 'all' ? 'var(--bg-primary)' : 'var(--text-secondary)',
            padding: '6px 2px',
            fontSize: '11px',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            letterSpacing: '0px'
          }}
          onClick={() => setFilterType('all')}
        >
          All
        </button>

        <button
          className="btn btn-sm"
          style={{
            background: filterType === 'expense' ? 'var(--accent-red)' : 'transparent',
            color: filterType === 'expense' ? '#ffffff' : 'var(--text-secondary)',
            borderColor: filterType === 'expense' ? 'var(--accent-red)' : 'var(--border-strong)',
            padding: '6px 2px',
            fontSize: '11px',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            letterSpacing: '0px',
            gap: '3px'
          }}
          onClick={() => setFilterType('expense')}
        >
          <ArrowDownLeft size={13} style={{ flexShrink: 0 }} /> Expenses
        </button>

        <button
          className="btn btn-sm"
          style={{
            background: filterType === 'income' ? 'var(--accent-green)' : 'transparent',
            color: filterType === 'income' ? '#000000' : 'var(--text-secondary)',
            borderColor: filterType === 'income' ? 'var(--accent-green)' : 'var(--border-strong)',
            padding: '6px 2px',
            fontSize: '11px',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            letterSpacing: '0px',
            gap: '3px'
          }}
          onClick={() => setFilterType('income')}
        >
          <ArrowUpRight size={13} style={{ flexShrink: 0 }} /> Income
        </button>

        <button
          className="btn btn-sm"
          style={{
            background: filterType === 'transfer' ? 'var(--accent-blue)' : 'transparent',
            color: filterType === 'transfer' ? '#000000' : 'var(--text-secondary)',
            borderColor: filterType === 'transfer' ? 'var(--accent-blue)' : 'var(--border-strong)',
            padding: '6px 2px',
            fontSize: '11px',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            letterSpacing: '0px',
            gap: '3px'
          }}
          onClick={() => setFilterType('transfer')}
        >
          <ArrowLeftRight size={13} style={{ flexShrink: 0 }} /> Transfers
        </button>
      </div>

      {/* Account & Category Filter Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
        <select
          className="form-select"
          value={selectedAccount}
          onChange={e => setSelectedAccount(e.target.value)}
          style={{ fontSize: '12px', padding: '10px' }}
        >
          <option value="all">All Wallets</option>
          {PAYMENT_ACCOUNTS.map(acc => (
            <option key={acc.id} value={acc.id}>
              {acc.name}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          style={{ fontSize: '12px', padding: '10px' }}
        >
          <option value="all">All Categories</option>
          {DEFAULT_CATEGORIES.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Scope toggle: Month vs All Time */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: '14px' }}>
        <button
          className="btn btn-sm btn-outline"
          style={{ fontSize: '11px', padding: '4px 10px', minHeight: '28px' }}
          onClick={() => setFilterByMonth(!filterByMonth)}
        >
          Filter: {filterByMonth ? 'This Month Only' : 'All Time History'}
        </button>
      </div>

      {/* Filter summary card */}
      <div className="card" style={{ padding: '12px 16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            Showing <strong>{filteredList.length}</strong> items
          </span>
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--accent-green)', fontWeight: 800 }}>
              +{formatCurrency(totalIn, currency)}
            </span>
            <span style={{ color: 'var(--accent-red)', fontWeight: 800 }}>
              -{formatCurrency(totalOut, currency)}
            </span>
            {totalTransferred > 0 && (
              <span style={{ color: 'var(--accent-blue)', fontWeight: 800 }}>
                ⇄ {formatCurrency(totalTransferred, currency)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div style={{ marginBottom: '40px' }}>
        {filteredList.length === 0 ? (
          <EmptyState
            title="No matching transactions"
            message="Try adjusting your filters or search terms, or add a new transaction."
          />
        ) : (
          filteredList.map(tx => (
            <TransactionItem key={tx.id} transaction={tx} />
          ))
        )}
      </div>
    </div>
  );
}
