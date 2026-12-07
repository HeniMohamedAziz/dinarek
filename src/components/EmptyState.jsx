import React from 'react';
import { PlusCircle } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';

export default function EmptyState({ title = 'No transactions found', message = 'Start tracking your money entering and spending.' }) {
  const { openAddModal } = useBudget();

  return (
    <div className="empty-state">
      <PlusCircle size={36} color="var(--accent-green)" />
      <div className="empty-title">{title}</div>
      <p className="empty-desc">{message}</p>
      <button className="btn btn-sm btn-green" onClick={() => openAddModal()}>
        + Add Transaction
      </button>
    </div>
  );
}
