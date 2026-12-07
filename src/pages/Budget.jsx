import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency, DEFAULT_CATEGORIES, INITIAL_BUDGET_LIMITS, PAYMENT_ACCOUNTS } from '../utils/helpers';
import BudgetCard from '../components/BudgetCard';
import MonthNavigator from '../components/MonthNavigator';
import AccountIcon from '../components/AccountIcon';
import CategoryIcon from '../components/CategoryIcon';
import { Target, ShieldAlert, Sparkles, Check, Edit3, Repeat, Plus, Trash2 } from 'lucide-react';

export default function Budget() {
  const {
    budgetLimits,
    monthlyMetrics,
    monthlyTarget,
    setMonthlyTarget,
    setCategoryLimit,
    currency,
    selectedMonth,
    recurringBills,
    addRecurringBill,
    deleteRecurringBill,
    postRecurringBill,
    isBillPostedForMonth
  } = useBudget();

  const { categorySpend, expense } = monthlyMetrics;
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(monthlyTarget);

  // New recurring bill form state
  const [showAddRecurring, setShowAddRecurring] = useState(false);
  const [newRecTitle, setNewRecTitle] = useState('');
  const [newRecAmount, setNewRecAmount] = useState('');
  const [newRecCategory, setNewRecCategory] = useState('bills');
  const [newRecAccount, setNewRecAccount] = useState('bank');
  const [newRecDueDay, setNewRecDueDay] = useState('1');

  const expenseCategories = DEFAULT_CATEGORIES.filter(c => c.type === 'expense');

  // Calculate sum of all category limits
  const totalAllocatedBudget = expenseCategories.reduce((acc, cat) => {
    return acc + (budgetLimits[cat.id] || 0);
  }, 0);

  const handleSaveTarget = () => {
    setMonthlyTarget(targetInput);
    setIsEditingTarget(false);
  };

  const handleApplyDefaults = () => {
    if (window.confirm('Reset all category limits to recommended defaults?')) {
      Object.entries(INITIAL_BUDGET_LIMITS).forEach(([catId, limit]) => {
        setCategoryLimit(catId, limit);
      });
    }
  };

  const handleSaveNewRecurring = (e) => {
    e.preventDefault();
    const amt = parseFloat(newRecAmount);
    if (!newRecTitle.trim() || !amt || amt <= 0) return;

    addRecurringBill({
      title: newRecTitle.trim(),
      amount: amt,
      type: 'expense',
      category: newRecCategory,
      account: newRecAccount,
      dueDay: parseInt(newRecDueDay) || 1
    });

    setNewRecTitle('');
    setNewRecAmount('');
    setShowAddRecurring(false);
  };

  // Stats on category compliance
  let safeCount = 0;
  let warnCount = 0;
  let overCount = 0;

  expenseCategories.forEach(cat => {
    const spent = categorySpend[cat.id] || 0;
    const limit = budgetLimits[cat.id] || 0;
    if (limit > 0) {
      if (spent > limit) overCount++;
      else if (spent >= limit * 0.8) warnCount++;
      else safeCount++;
    }
  });

  return (
    <div className="page-budget app-container" style={{ paddingTop: '20px' }}>
      {/* Month Navigator */}
      <MonthNavigator />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
            Spending Safeguards
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Budget Limits</h2>
        </div>

        <button className="btn btn-sm btn-outline" onClick={handleApplyDefaults} title="Reset to defaults">
          <Sparkles size={14} /> Auto-Limits
        </button>
      </div>

      {/* Target Monthly Spending Cap Editor */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
              Total Monthly Spending Cap
            </div>
            {isEditingTarget ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <input
                  type="number"
                  className="form-input mono-num"
                  style={{ width: '160px', padding: '8px', fontSize: '18px', fontWeight: 800 }}
                  value={targetInput}
                  onChange={e => setTargetInput(e.target.value)}
                  autoFocus
                />
                <button className="btn btn-sm btn-green" onClick={handleSaveTarget}>
                  <Check size={16} /> Save
                </button>
                <button className="btn btn-sm btn-outline" onClick={() => setIsEditingTarget(false)}>
                  Cancel
                </button>
              </div>
            ) : (
              <div className="mono-num" style={{ fontSize: '28px', fontWeight: 800, marginTop: '4px' }}>
                {formatCurrency(monthlyTarget, currency)}
              </div>
            )}
          </div>

          {!isEditingTarget && (
            <button
              className="btn btn-sm btn-outline"
              onClick={() => {
                setTargetInput(monthlyTarget);
                setIsEditingTarget(true);
              }}
            >
              <Edit3 size={14} /> Edit Cap
            </button>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
          <span>Actual Spent: <strong className="mono-num" style={{ color: 'var(--text-primary)' }}>{formatCurrency(expense, currency)}</strong></span>
          <span>Sum of Category Limits: <strong className="mono-num" style={{ color: 'var(--text-primary)' }}>{formatCurrency(totalAllocatedBudget, currency)}</strong></span>
        </div>
      </div>

      {/* Compliance summary status pills */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '24px' }}>
        <div className="card" style={{ padding: '12px', textAlign: 'center', marginBottom: 0 }}>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--accent-green)' }}>{safeCount}</div>
          <div style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-secondary)' }}>
            Under Control
          </div>
        </div>

        <div className="card" style={{ padding: '12px', textAlign: 'center', marginBottom: 0 }}>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--accent-yellow)' }}>{warnCount}</div>
          <div style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-secondary)' }}>
            Warning (80%+)
          </div>
        </div>

        <div className="card" style={{ padding: '12px', textAlign: 'center', marginBottom: 0 }}>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--accent-red)' }}>{overCount}</div>
          <div style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-secondary)' }}>
            Over Limit
          </div>
        </div>
      </div>

      {/* Recurring Bills & Subscriptions Section */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div className="sh" style={{ margin: 0 }}>
            <Repeat size={14} style={{ marginRight: '6px' }} /> Recurring Bills & Subscriptions ({recurringBills.length})
          </div>
          <button
            className="btn btn-sm btn-outline"
            style={{ fontSize: '11px', padding: '4px 10px', minHeight: '30px' }}
            onClick={() => setShowAddRecurring(!showAddRecurring)}
          >
            <Plus size={14} /> {showAddRecurring ? 'Cancel' : 'Add Bill'}
          </button>
        </div>

        {showAddRecurring && (
          <form onSubmit={handleSaveNewRecurring} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '14px', marginBottom: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
              <div>
                <label className="form-label">Bill Name</label>
                <input
                  type="text"
                  placeholder="e.g. Internet Topnet / Rent"
                  className="form-input"
                  style={{ fontSize: '13px', padding: '8px 10px' }}
                  value={newRecTitle}
                  onChange={e => setNewRecTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="form-label">Amount ({currency === 'TND' ? 'DT' : currency})</label>
                <input
                  type="number"
                  placeholder="0.000"
                  className="form-input mono-num"
                  style={{ fontSize: '13px', padding: '8px 10px' }}
                  value={newRecAmount}
                  onChange={e => setNewRecAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              <div>
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  style={{ fontSize: '12px', padding: '8px' }}
                  value={newRecCategory}
                  onChange={e => setNewRecCategory(e.target.value)}
                >
                  {expenseCategories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Wallet</label>
                <select
                  className="form-select"
                  style={{ fontSize: '12px', padding: '8px' }}
                  value={newRecAccount}
                  onChange={e => setNewRecAccount(e.target.value)}
                >
                  {PAYMENT_ACCOUNTS.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Due Day</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  className="form-input mono-num"
                  style={{ fontSize: '13px', padding: '8px' }}
                  value={newRecDueDay}
                  onChange={e => setNewRecDueDay(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-sm btn-green" style={{ width: '100%' }}>
              <Check size={14} /> Save Recurring Bill
            </button>
          </form>
        )}

        {recurringBills.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center', padding: '16px 0' }}>
            No recurring bills added yet. Track rent, subscriptions, gym, and utilities automatically.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {recurringBills.map(bill => {
              const isPosted = isBillPostedForMonth(bill.id, selectedMonth);
              return (
                <div
                  key={bill.id}
                  style={{
                    border: '1px solid var(--border-color)',
                    padding: '10px 12px',
                    background: 'var(--bg-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="tx-icon-box" style={{ width: '32px', height: '32px' }}>
                      <CategoryIcon categoryId={bill.category} size={16} />
                    </div>
                    <div>
                      <strong style={{ fontSize: '13px' }}>{bill.title}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span>Due Day {bill.dueDay || 1}</span>
                        <span>•</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <AccountIcon accountId={bill.account || 'bank'} size={12} />
                          <span style={{ textTransform: 'capitalize' }}>{bill.account || 'bank'}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="mono-num" style={{ fontWeight: 800, fontSize: '14px' }}>
                      {formatCurrency(bill.amount, currency)}
                    </span>

                    {isPosted ? (
                      <span className="badge badge-green" style={{ fontSize: '10px' }}>
                        <Check size={10} /> Posted
                      </span>
                    ) : (
                      <button
                        className="btn btn-sm btn-outline"
                        style={{ fontSize: '10px', padding: '4px 8px', minHeight: '28px' }}
                        onClick={() => postRecurringBill(bill, selectedMonth)}
                        title="Post this bill to current month ledger"
                      >
                        Post to Month
                      </button>
                    )}

                    <button
                      className="btn btn-sm btn-outline"
                      style={{ padding: '4px 8px', minHeight: '28px', color: 'var(--accent-red)', borderColor: 'var(--border-color)' }}
                      onClick={() => deleteRecurringBill(bill.id)}
                      title="Delete recurring bill"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Limits List */}
      <div style={{ marginBottom: '40px' }}>
        <div className="sh">Category Limits & Progress</div>
        {expenseCategories.map(cat => {
          const spent = categorySpend[cat.id] || 0;
          const limit = budgetLimits[cat.id] || 0;
          return (
            <BudgetCard
              key={cat.id}
              category={cat}
              spent={spent}
              limit={limit}
            />
          );
        })}
      </div>
    </div>
  );
}

