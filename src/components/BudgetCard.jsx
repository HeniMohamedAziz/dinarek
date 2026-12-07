import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency } from '../utils/helpers';
import CategoryIcon from './CategoryIcon';
import { AlertTriangle, CheckCircle2, Edit2, Check } from 'lucide-react';

export default function BudgetCard({ category, spent = 0, limit = 0 }) {
  const { setCategoryLimit, currency } = useBudget();
  const [isEditing, setIsEditing] = useState(false);
  const [newLimit, setNewLimit] = useState(limit);

  const percentage = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : (spent > 0 ? 100 : 0);
  const isOver = spent > limit && limit > 0;
  const isWarning = percentage >= 80 && !isOver;
  const remaining = Math.max(0, limit - spent);
  const overAmount = Math.max(0, spent - limit);

  const handleSaveLimit = () => {
    setCategoryLimit(category.id, newLimit);
    setIsEditing(false);
  };

  let statusBadge = (
    <span className="badge badge-green">
      <CheckCircle2 size={12} /> OK ({percentage}%)
    </span>
  );

  if (isOver) {
    statusBadge = (
      <span className="badge badge-red">
        <AlertTriangle size={12} /> OVER (+{formatCurrency(overAmount, currency)})
      </span>
    );
  } else if (isWarning) {
    statusBadge = (
      <span className="badge badge-yellow">
        <AlertTriangle size={12} /> WARN ({percentage}%)
      </span>
    );
  }

  let barClass = 'budget-progress-fill';
  if (isOver) barClass += ' danger';
  else if (isWarning) barClass += ' warning';

  return (
    <div className="card" style={{ marginBottom: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
          <div className="tx-icon-box" style={{ width: '36px', height: '36px', flexShrink: 0 }}>
            <CategoryIcon categoryId={category.id} size={18} />
          </div>
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {category.name}
            </h4>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Limit: {formatCurrency(limit, currency)}
            </div>
          </div>
        </div>

        <div style={{ flexShrink: 0 }}>{statusBadge}</div>
      </div>

      {/* Progress Bar */}
      <div className="budget-progress-bg">
        <div className={barClass} style={{ width: `${percentage}%` }} />
      </div>

      {/* Spent and Remaining breakdown */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '12px' }}>
        <div>
          <span style={{ color: 'var(--text-secondary)' }}>Spent: </span>
          <span className="mono-num" style={{ fontWeight: 800 }}>{formatCurrency(spent, currency)}</span>
        </div>

        <div>
          {isOver ? (
            <span style={{ color: 'var(--accent-red)', fontWeight: 800 }}>
              Exceeded by {formatCurrency(overAmount, currency)}
            </span>
          ) : (
            <span>
              <span style={{ color: 'var(--text-secondary)' }}>Remaining: </span>
              <span className="mono-num" style={{ fontWeight: 800, color: 'var(--accent-green)' }}>
                {formatCurrency(remaining, currency)}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Limit quick edit control */}
      <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
        {isEditing ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>New Limit:</span>
            <input
              type="number"
              className="form-input mono-num"
              style={{ padding: '6px 10px', fontSize: '13px', height: '32px' }}
              value={newLimit}
              onChange={e => setNewLimit(e.target.value)}
              autoFocus
            />
            <button className="btn btn-sm btn-green" onClick={handleSaveLimit} style={{ minHeight: '32px', padding: '4px 10px' }}>
              <Check size={14} />
            </button>
            <button className="btn btn-sm btn-outline" onClick={() => setIsEditing(false)} style={{ minHeight: '32px', padding: '4px 10px' }}>
              Cancel
            </button>
          </div>
        ) : (
          <button
            className="btn btn-sm btn-outline"
            style={{ minHeight: '28px', padding: '4px 10px', fontSize: '10px' }}
            onClick={() => {
              setNewLimit(limit);
              setIsEditing(true);
            }}
          >
            <Edit2 size={12} /> Adjust Limit
          </button>
        )}
      </div>
    </div>
  );
}
