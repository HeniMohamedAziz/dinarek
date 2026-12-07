import React from 'react';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency, formatMonthName, DEFAULT_CATEGORIES, PAYMENT_ACCOUNTS } from '../utils/helpers';
import TransactionItem from '../components/TransactionItem';
import EmptyState from '../components/EmptyState';
import MonthNavigator from '../components/MonthNavigator';
import AccountIcon from '../components/AccountIcon';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Plus,
  Repeat,
  Check,
  ArrowLeftRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const {
    monthlyMetrics,
    currentMonthTransactions,
    selectedMonth,
    monthlyTarget,
    budgetLimits,
    openAddModal,
    currency,
    accountBalances,
    recurringBills,
    postRecurringBill,
    isBillPostedForMonth
  } = useBudget();

  const { income, expense, netBalance, savingsRate, categorySpend } = monthlyMetrics;

  const targetPercentage = monthlyTarget > 0 ? Math.min(100, Math.round((expense / monthlyTarget) * 100)) : 0;
  const isTargetOver = expense > monthlyTarget && monthlyTarget > 0;
  const remainingBudget = Math.max(0, monthlyTarget - expense);

  // Recent 5 transactions
  const recentTransactions = currentMonthTransactions.slice(0, 5);

  // Categories nearing or over limit
  const alertCategories = DEFAULT_CATEGORIES.filter(c => {
    if (c.type !== 'expense') return false;
    const spent = categorySpend[c.id] || 0;
    const limit = budgetLimits[c.id] || 0;
    return limit > 0 && spent >= limit * 0.8;
  });

  // Pending recurring bills for the selected month
  const pendingBills = recurringBills.filter(b => b.active && !isBillPostedForMonth(b.id, selectedMonth));

  return (
    <div className="page-dashboard" style={{ paddingTop: '16px' }}>
      <div className="app-container">
        {/* Month-by-Month History Navigator */}
        <MonthNavigator />
        {/* Month Header Banner */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
              Monthly Overview
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.5px' }}>
              {formatMonthName(selectedMonth)}
            </h2>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${netBalance >= 0 ? 'badge-green' : 'badge-red'}`}>
              <TrendingUp size={12} /> {netBalance >= 0 ? 'Surplus' : 'Deficit'}
            </span>
          </div>
        </div>

        {/* Primary Cashflow Summary Grid */}
        <div className="summary-grid">
          {/* Net Balance Card */}
          <div className="summary-card full-width">
            <div className="summary-label">
              <span>Net Available Balance</span>
              <Wallet size={16} color={netBalance >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'} />
            </div>
            <div
              className="summary-value mono-num"
              style={{
                fontSize: '32px',
                color: netBalance >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'
              }}
            >
              {formatCurrency(netBalance, currency)}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Savings Rate: <strong style={{ color: 'var(--text-primary)' }}>{savingsRate}%</strong> of monthly income retained
            </div>
          </div>

          {/* Income (Money Entering) */}
          <div className="summary-card">
            <div className="summary-label">
              <span>Income In</span>
              <ArrowUpRight size={16} color="var(--accent-green)" />
            </div>
            <div className="summary-value mono-num" style={{ color: 'var(--accent-green)' }}>
              +{formatCurrency(income, currency)}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Money Entering
            </div>
          </div>

          {/* Expenses (Money Going Back) */}
          <div className="summary-card">
            <div className="summary-label">
              <span>Expenses Out</span>
              <ArrowDownLeft size={16} color="var(--accent-red)" />
            </div>
            <div className="summary-value mono-num" style={{ color: 'var(--accent-red)' }}>
              -{formatCurrency(expense, currency)}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Money Spent
            </div>
          </div>
        </div>

        {/* Payment Wallets & Accounts Breakdown */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div className="sh" style={{ margin: 0 }}>
              <Wallet size={14} style={{ marginRight: '6px' }} /> Account Balances
            </div>
            <button
              className="btn btn-sm btn-outline"
              style={{ fontSize: '10px', padding: '3px 8px', minHeight: '28px', borderColor: 'var(--accent-blue)', color: 'var(--text-primary)' }}
              onClick={() => openAddModal({ type: 'transfer' })}
              title="Transfer funds between accounts"
            >
              <ArrowLeftRight size={12} style={{ marginRight: '4px' }} /> Transfer
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            {PAYMENT_ACCOUNTS.map(acc => {
              const bal = accountBalances[acc.id] || 0;
              return (
                <div
                  key={acc.id}
                  style={{
                    border: '1px solid var(--border-color)',
                    padding: '10px 12px',
                    background: 'var(--bg-secondary)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    <AccountIcon accountId={acc.id} size={14} />
                    <span>{acc.name}</span>
                  </div>
                  <div
                    className="mono-num"
                    style={{
                      fontSize: '16px',
                      fontWeight: 800,
                      marginTop: '4px',
                      color: bal >= 0 ? 'var(--text-primary)' : 'var(--accent-red)'
                    }}
                  >
                    {formatCurrency(bal, currency)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pending Recurring Bills for this month */}
        {pendingBills.length > 0 && (
          <div className="card" style={{ marginBottom: '20px', borderColor: 'var(--accent-blue)', background: 'var(--bg-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent-blue)' }}>
                  <Repeat size={14} /> Recurring Bills Due ({pendingBills.length})
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {pendingBills.map(b => b.title).join(', ')}
                </div>
              </div>
              <button
                className="btn btn-sm btn-outline"
                style={{ borderColor: 'var(--accent-blue)', color: 'var(--text-primary)' }}
                onClick={() => {
                  pendingBills.forEach(b => postRecurringBill(b, selectedMonth));
                }}
              >
                <Check size={14} /> Post All to Month
              </button>
            </div>
          </div>
        )}

        {/* Overall Monthly Budget Cap / Limit Tracker */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} color={isTargetOver ? 'var(--accent-red)' : 'var(--accent-green)'} />
              <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                Monthly Spending Limit
              </span>
            </div>
            <span className="mono-num" style={{ fontSize: '13px', fontWeight: 700 }}>
              {targetPercentage}% Cap Used
            </span>
          </div>

          <div className="budget-progress-bg">
            <div
              className={`budget-progress-fill ${isTargetOver ? 'danger' : targetPercentage >= 80 ? 'warning' : ''}`}
              style={{ width: `${targetPercentage}%` }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>
              Spent: <strong className="mono-num" style={{ color: 'var(--text-primary)' }}>{formatCurrency(expense, currency)}</strong>
            </span>
            <span>
              Limit: <strong className="mono-num">{formatCurrency(monthlyTarget, currency)}</strong>
            </span>
          </div>

          {isTargetOver ? (
            <div style={{ marginTop: '8px', color: 'var(--accent-red)', fontSize: '11px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <AlertTriangle size={13} /> You have exceeded your target monthly budget by {formatCurrency(expense - monthlyTarget, currency)}!
            </div>
          ) : (
            <div style={{ marginTop: '8px', color: 'var(--text-muted)', fontSize: '11px' }}>
              Remaining safe spending limit: <strong style={{ color: 'var(--accent-green)' }}>{formatCurrency(remainingBudget, currency)}</strong>
            </div>
          )}
        </div>

        {/* Budget Limit Warnings (if any category is >= 80%) */}
        {alertCategories.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <div className="sh" style={{ color: 'var(--accent-yellow)' }}>
              <AlertTriangle size={14} style={{ marginRight: '6px' }} />
              Spending Limit Alerts ({alertCategories.length})
            </div>
            {alertCategories.map(cat => {
              const spent = categorySpend[cat.id] || 0;
              const limit = budgetLimits[cat.id] || 0;
              const isOver = spent > limit;
              return (
                <div
                  key={cat.id}
                  className="card"
                  style={{
                    padding: '12px 16px',
                    borderColor: isOver ? 'var(--accent-red)' : 'var(--accent-yellow)',
                    marginBottom: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ fontSize: '13px', textTransform: 'uppercase' }}>{cat.name}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                        Spent {formatCurrency(spent, currency)} of {formatCurrency(limit, currency)} limit
                      </div>
                    </div>
                    <span className={`badge ${isOver ? 'badge-red' : 'badge-yellow'}`}>
                      {isOver ? 'Over Limit' : '80%+ Reached'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '28px' }}>
          <button
            className="btn btn-green"
            onClick={() => openAddModal()}
            style={{ width: '100%' }}
          >
            <Plus size={16} strokeWidth={3} /> Record Entry
          </button>
          <Link to="/budget" className="btn btn-outline" style={{ width: '100%' }}>
            Manage Limits
          </Link>
        </div>

        {/* Recent Transactions Feed */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div className="sh" style={{ margin: 0, flex: 1 }}>
              Recent Activity
            </div>
            <Link
              to="/transactions"
              style={{
                fontSize: '11px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                color: 'var(--accent-green)'
              }}
            >
              View All <ArrowRight size={12} />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <EmptyState message="No transactions recorded this month yet. Tap Record Entry to start." />
          ) : (
            <div>
              {recentTransactions.map(tx => (
                <TransactionItem key={tx.id} transaction={tx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
