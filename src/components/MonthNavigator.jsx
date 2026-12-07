import React from 'react';
import { useBudget } from '../context/BudgetContext';
import { formatMonthName, getCurrentMonthKey } from '../utils/helpers';
import { ChevronLeft, ChevronRight, ChevronsLeft, Calendar } from 'lucide-react';

export default function MonthNavigator() {
  const { selectedMonth, goToPrevMonth, goToNextMonth, goToCurrentMonth } = useBudget();
  const isCurrent = selectedMonth === getCurrentMonthKey();

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        border: 'var(--border-width) solid var(--border-strong)',
        background: 'var(--bg-card)',
        padding: '8px 12px',
        marginBottom: '16px',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button
          className="btn btn-sm btn-outline btn-icon"
          onClick={goToCurrentMonth}
          disabled={isCurrent}
          style={{
            opacity: isCurrent ? 0.3 : 1,
            cursor: isCurrent ? 'default' : 'pointer'
          }}
          title="Jump to Current Month (Today)"
          aria-label="Jump to Current Month (Today)"
        >
          <ChevronsLeft size={18} />
        </button>

        <button
          className="btn btn-sm btn-outline btn-icon"
          onClick={goToPrevMonth}
          title="Previous Month"
          aria-label="Previous Month"
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      <div style={{ textAlign: 'center', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Calendar size={16} color="var(--accent-green)" />
        <span style={{ fontSize: '14px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
          {formatMonthName(selectedMonth)}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button
          className="btn btn-sm btn-outline btn-icon"
          onClick={goToNextMonth}
          title="Next Month"
          aria-label="Next Month"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
