import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Storage, STORAGE_KEYS } from '../utils/storage';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_BUDGET_LIMITS,
  getCurrentMonthKey,
  getPrevMonthKey,
  getNextMonthKey
} from '../utils/helpers';
import { TelegramService } from '../utils/telegram';

const BudgetContext = createContext();

export function BudgetProvider({ children }) {
  // Default to dark theme
  const [theme, setTheme] = useState(() => {
    return Storage.get(STORAGE_KEYS.THEME, 'dark');
  });

  // Currency
  const [currency, setCurrencyState] = useState(() => {
    return Storage.get(STORAGE_KEYS.CURRENCY, 'TND');
  });

  // Transactions list
  const [transactions, setTransactions] = useState(() => {
    const saved = Storage.get(STORAGE_KEYS.TRANSACTIONS);
    return Array.isArray(saved) ? saved : [];
  });

  // Recurring bills & subscriptions
  const [recurringBills, setRecurringBills] = useState(() => {
    return Storage.get('dinarek_recurring_bills', []);
  });

  // Category budget limits
  const [budgetLimits, setBudgetLimitsState] = useState(() => {
    const saved = Storage.get(STORAGE_KEYS.BUDGET_LIMITS);
    return saved !== null ? saved : INITIAL_BUDGET_LIMITS;
  });

  // Overall monthly target limit
  const [monthlyTarget, setMonthlyTargetState] = useState(() => {
    return Storage.get(STORAGE_KEYS.MONTHLY_TARGET, 3000);
  });

  // Selected Month filter (e.g. 2026-09)
  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthKey());

  // Quick Add / Edit Transaction Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  // Sync theme to DOM attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    Storage.set(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  // Persist transactions
  useEffect(() => {
    Storage.set(STORAGE_KEYS.TRANSACTIONS, transactions);
  }, [transactions]);

  // Persist recurring bills
  useEffect(() => {
    Storage.set('dinarek_recurring_bills', recurringBills);
  }, [recurringBills]);

  // Persist budget limits
  useEffect(() => {
    Storage.set(STORAGE_KEYS.BUDGET_LIMITS, budgetLimits);
  }, [budgetLimits]);

  // Persist monthly target
  useEffect(() => {
    Storage.set(STORAGE_KEYS.MONTHLY_TARGET, monthlyTarget);
  }, [monthlyTarget]);

  // Persist currency
  const setCurrency = (c) => {
    setCurrencyState(c);
    Storage.set(STORAGE_KEYS.CURRENCY, c);
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const addTransaction = (txData) => {
    const newTx = {
      ...txData,
      id: 'tx-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
      amount: parseFloat(txData.amount) || 0
    };
    setTransactions(prev => [newTx, ...prev]);

    // If Telegram auto-backup is enabled, send in background
    setTimeout(() => {
      const cfg = TelegramService.getConfig();
      if (cfg.autoBackup && cfg.token && cfg.chatId) {
        TelegramService.sendBackup(monthlyMetrics, currency).catch(e => console.log('TG Auto-backup:', e));
      }
    }, 500);
  };

  const updateTransaction = (id, updatedData) => {
    setTransactions(prev =>
      prev.map(tx => (tx.id === id ? { ...tx, ...updatedData, amount: parseFloat(updatedData.amount) || 0 } : tx))
    );
  };

  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
  };

  const setCategoryLimit = (categoryId, amount) => {
    setBudgetLimitsState(prev => ({
      ...prev,
      [categoryId]: Math.max(0, parseFloat(amount) || 0)
    }));
  };

  const setMonthlyTarget = (amount) => {
    setMonthlyTargetState(Math.max(0, parseFloat(amount) || 0));
  };

  const openAddModal = (tx = null) => {
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const closeAddModal = () => {
    setEditingTx(null);
    setIsModalOpen(false);
  };

  const resetAllData = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgetLimitsState(INITIAL_BUDGET_LIMITS);
    setMonthlyTargetState(3000);
    setCurrencyState('TND');
  };

  // Filter transactions for currently selected month
  const currentMonthTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (!tx.date) return false;
      return tx.date.startsWith(selectedMonth);
    });
  }, [transactions, selectedMonth]);

  const goToPrevMonth = () => {
    setSelectedMonth(prev => getPrevMonthKey(prev));
  };

  const goToNextMonth = () => {
    setSelectedMonth(prev => getNextMonthKey(prev));
  };

  const goToCurrentMonth = () => {
    setSelectedMonth(getCurrentMonthKey());
  };

  // Recurring bills actions
  const addRecurringBill = (billData) => {
    const newBill = {
      ...billData,
      id: 'rec-' + Date.now(),
      amount: parseFloat(billData.amount) || 0,
      active: true
    };
    setRecurringBills(prev => [newBill, ...prev]);
  };

  const updateRecurringBill = (id, updatedData) => {
    setRecurringBills(prev =>
      prev.map(b => (b.id === id ? { ...b, ...updatedData, amount: parseFloat(updatedData.amount) || 0 } : b))
    );
  };

  const deleteRecurringBill = (id) => {
    setRecurringBills(prev => prev.filter(b => b.id !== id));
  };

  const isBillPostedForMonth = (billId, monthKey = selectedMonth) => {
    return transactions.some(tx => tx.recurringBillId === billId && tx.date?.startsWith(monthKey));
  };

  const postRecurringBill = (bill, monthKey = selectedMonth) => {
    if (isBillPostedForMonth(bill.id, monthKey)) return;
    const day = String(bill.dueDay || 1).padStart(2, '0');
    const dateStr = `${monthKey}-${day}`;
    addTransaction({
      type: bill.type || 'expense',
      amount: bill.amount,
      category: bill.category || 'bills',
      account: bill.account || 'bank',
      note: `${bill.title} (Recurring)`,
      date: dateStr,
      recurringBillId: bill.id
    });
  };

  // Account running balances
  const accountBalances = useMemo(() => {
    const balances = {
      cash: 0,
      bank: 0,
      d17: 0,
      savings: 0
    };
    transactions.forEach(tx => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        const acc = tx.account || 'cash';
        if (balances[acc] === undefined) balances[acc] = 0;
        balances[acc] += amt;
      } else if (tx.type === 'transfer') {
        const fromAcc = tx.fromAccount || tx.account || 'bank';
        const toAcc = tx.toAccount || 'cash';
        if (balances[fromAcc] === undefined) balances[fromAcc] = 0;
        if (balances[toAcc] === undefined) balances[toAcc] = 0;
        balances[fromAcc] -= amt;
        balances[toAcc] += amt;
      } else {
        // expense
        const acc = tx.account || 'cash';
        if (balances[acc] === undefined) balances[acc] = 0;
        balances[acc] -= amt;
      }
    });
    return balances;
  }, [transactions]);

  // Aggregate monthly totals
  const monthlyMetrics = useMemo(() => {
    let income = 0;
    let expense = 0;
    const categorySpend = {};

    currentMonthTransactions.forEach(tx => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        income += amt;
      } else if (tx.type === 'expense') {
        expense += amt;
        categorySpend[tx.category] = (categorySpend[tx.category] || 0) + amt;
      }
      // Note: 'transfer' transactions are internal balance shifts and do not affect monthly expenses/income
    });

    const netBalance = income - expense;
    const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;

    return {
      income,
      expense,
      netBalance,
      savingsRate,
      categorySpend
    };
  }, [currentMonthTransactions]);

  const value = {
    theme,
    toggleTheme,
    currency,
    setCurrency,
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    budgetLimits,
    setCategoryLimit,
    monthlyTarget,
    setMonthlyTarget,
    selectedMonth,
    setSelectedMonth,
    goToPrevMonth,
    goToNextMonth,
    goToCurrentMonth,
    recurringBills,
    addRecurringBill,
    updateRecurringBill,
    deleteRecurringBill,
    postRecurringBill,
    isBillPostedForMonth,
    accountBalances,
    currentMonthTransactions,
    monthlyMetrics,
    isModalOpen,
    editingTx,
    openAddModal,
    closeAddModal,
    resetAllData
  };

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export function useBudget() {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
}
