import React from 'react';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency, formatDate, DEFAULT_CATEGORIES } from '../utils/helpers';
import CategoryIcon from './CategoryIcon';
import AccountIcon from './AccountIcon';

export default function TransactionItem({ transaction }) {
  const { openAddModal, currency } = useBudget();
  const isTransfer = transaction.type === 'transfer';
  const isIncome = transaction.type === 'income';
  const cat = DEFAULT_CATEGORIES.find(c => c.id === transaction.category);

  return (
    <div
      className="tx-item"
      onClick={() => openAddModal(transaction)}
      title="Click to edit or delete"
    >
      <div className="tx-icon-box">
        <CategoryIcon categoryId={isTransfer ? 'transfer' : transaction.category} size={20} />
      </div>

      <div className="tx-info">
        <div className="tx-title">{transaction.note || (isTransfer ? 'Funds Transfer' : cat?.name || 'Transaction')}</div>
        <div className="tx-meta">
          <span style={{ fontWeight: 700, color: isTransfer ? 'var(--accent-blue)' : undefined }}>
            {isTransfer ? 'Transfer' : cat?.name || 'General'}
          </span>
          <span>•</span>
          {isTransfer ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <AccountIcon accountId={transaction.fromAccount || transaction.account || 'bank'} size={12} />
              <span style={{ textTransform: 'capitalize' }}>{transaction.fromAccount || transaction.account || 'bank'}</span>
              <span style={{ color: 'var(--text-muted)' }}>→</span>
              <AccountIcon accountId={transaction.toAccount || 'cash'} size={12} />
              <span style={{ textTransform: 'capitalize' }}>{transaction.toAccount || 'cash'}</span>
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <AccountIcon accountId={transaction.account || 'cash'} size={12} />
              <span style={{ textTransform: 'capitalize' }}>{transaction.account || 'cash'}</span>
            </span>
          )}
          <span>•</span>
          <span>{formatDate(transaction.date)}</span>
        </div>
      </div>

      <div className={`tx-amount ${isTransfer ? 'transfer' : isIncome ? 'income' : 'expense'}`}>
        {isTransfer ? '⇄ ' : isIncome ? '+' : '-'}{formatCurrency(transaction.amount, currency)}
      </div>
    </div>
  );
}
