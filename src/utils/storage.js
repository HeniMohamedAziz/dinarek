// LocalStorage persistence utility for Dinarek

const STORAGE_KEYS = {
  TRANSACTIONS: 'dinarek_transactions',
  BUDGET_LIMITS: 'dinarek_budget_limits',
  MONTHLY_TARGET: 'dinarek_monthly_target',
  CURRENCY: 'dinarek_currency',
  THEME: 'dinarek_theme'
};

export const Storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error('Storage get error:', e);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Storage set error:', e);
    }
  },

  exportAllData() {
    const data = {
      app: 'Dinarek',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      transactions: Storage.get(STORAGE_KEYS.TRANSACTIONS, []),
      budgetLimits: Storage.get(STORAGE_KEYS.BUDGET_LIMITS, {}),
      monthlyTarget: Storage.get(STORAGE_KEYS.MONTHLY_TARGET, 2500),
      currency: Storage.get(STORAGE_KEYS.CURRENCY, 'TND'),
      theme: Storage.get(STORAGE_KEYS.THEME, 'dark')
    };
    return JSON.stringify(data, null, 2);
  },

  importAllData(jsonString) {
    try {
      if (!jsonString) return { success: false, error: 'Empty backup data' };
      const cleanString = typeof jsonString === 'string' ? jsonString.trim().replace(/^\uFEFF/, '') : jsonString;
      const parsed = typeof cleanString === 'string' ? JSON.parse(cleanString) : cleanString;
      if (!parsed || typeof parsed !== 'object') {
        return { success: false, error: 'Invalid data format' };
      }

      let importedAny = false;

      if (parsed.transactions && Array.isArray(parsed.transactions)) {
        Storage.set(STORAGE_KEYS.TRANSACTIONS, parsed.transactions);
        importedAny = true;
      }
      if (parsed.budgetLimits && typeof parsed.budgetLimits === 'object') {
        Storage.set(STORAGE_KEYS.BUDGET_LIMITS, parsed.budgetLimits);
        importedAny = true;
      }
      if (parsed.monthlyTarget !== undefined) {
        Storage.set(STORAGE_KEYS.MONTHLY_TARGET, parsed.monthlyTarget);
        importedAny = true;
      }
      if (parsed.currency) {
        Storage.set(STORAGE_KEYS.CURRENCY, parsed.currency);
        importedAny = true;
      }
      if (parsed.theme) {
        Storage.set(STORAGE_KEYS.THEME, parsed.theme);
        importedAny = true;
      }

      if (!importedAny && parsed.app !== 'Dinarek') {
        return { success: false, error: 'Backup does not contain Dinarek transactions or budget data' };
      }

      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  clearAll() {
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
  }
};

export { STORAGE_KEYS };
