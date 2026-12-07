import React from 'react';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency, formatMonthName, DEFAULT_CATEGORIES } from '../utils/helpers';
import {
  PieChart as RePieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { TrendingUp, PieChart, BarChart3, AlertCircle, Award } from 'lucide-react';
import MonthNavigator from '../components/MonthNavigator';

export default function Analytics() {
  const {
    monthlyMetrics,
    selectedMonth,
    currency,
    theme
  } = useBudget();

  const { income, expense, netBalance, savingsRate, categorySpend } = monthlyMetrics;

  // Pie chart data for expense categories
  const pieData = Object.entries(categorySpend)
    .filter(([_, value]) => value > 0)
    .map(([catId, value]) => {
      const cat = DEFAULT_CATEGORIES.find(c => c.id === catId);
      return {
        name: cat?.name || catId,
        value: Math.round(value * 100) / 100,
        color: cat?.color || '#00e676'
      };
    })
    .sort((a, b) => b.value - a.value);

  // Bar chart data comparing Income vs Expense
  const comparisonData = [
    {
      name: 'Cashflow',
      Income: income,
      Expenses: expense
    }
  ];

  // Daily average spend calculation for 30-day month
  const dailyAverage = expense > 0 ? (expense / 30).toFixed(2) : '0';

  const isDark = theme === 'dark';
  const textColor = isDark ? '#ffffff' : '#000000';
  const gridColor = isDark ? '#262626' : '#e0e0e0';

  return (
    <div className="page-analytics app-container" style={{ paddingTop: '20px' }}>
      {/* Month Navigator */}
      <MonthNavigator />

      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
          Financial Intelligence
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Analytics & Dashboards</h2>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Data for {formatMonthName(selectedMonth)}
        </div>
      </div>

      {/* Health Scorecard */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
        <div className="card" style={{ padding: '16px', marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
            <Award size={14} color="var(--accent-green)" /> Savings Rate
          </div>
          <div className="mono-num" style={{ fontSize: '26px', fontWeight: 800, marginTop: '6px', color: savingsRate >= 20 ? 'var(--accent-green)' : 'var(--text-primary)' }}>
            {savingsRate}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {savingsRate >= 20 ? 'Excellent financial cushion' : 'Aim for at least 20% savings'}
          </div>
        </div>

        <div className="card" style={{ padding: '16px', marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
            <TrendingUp size={14} color="var(--accent-blue)" /> Daily Burn Rate
          </div>
          <div className="mono-num" style={{ fontSize: '26px', fontWeight: 800, marginTop: '6px' }}>
            {formatCurrency(dailyAverage, currency)}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Estimated average per day
          </div>
        </div>
      </div>

      {/* Cashflow Comparison Bar Chart */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="sh" style={{ marginBottom: '14px' }}>
          <BarChart3 size={16} style={{ marginRight: '6px' }} /> Cashflow Flow (Entering vs Out)
        </div>
        <div style={{ width: '100%', height: 220, minWidth: 0, overflow: 'hidden' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonData}
              margin={{ top: 20, right: 20, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" stroke={textColor} tick={{ fill: textColor, fontSize: 12, fontWeight: 700 }} />
              <YAxis stroke={textColor} tick={{ fill: textColor, fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#000000' : '#ffffff',
                  borderColor: isDark ? '#ffffff' : '#000000',
                  borderWidth: 2,
                  color: textColor,
                  fontWeight: 700
                }}
                formatter={(val) => formatCurrency(val, currency)}
              />
              <Legend />
              <Bar dataKey="Income" fill="var(--accent-green)" />
              <Bar dataKey="Expenses" fill="var(--accent-red)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Expense Breakdown Donut/Pie Chart */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="sh" style={{ marginBottom: '14px' }}>
          <PieChart size={16} style={{ marginRight: '6px' }} /> Expense Breakdown by Category
        </div>

        {pieData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-secondary)', fontSize: '13px' }}>
            No expenses recorded yet to chart.
          </div>
        ) : (
          <>
            <div style={{ width: '100%', height: 260, minWidth: 0, overflow: 'hidden' }}>
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    stroke={isDark ? '#000000' : '#ffffff'}
                    strokeWidth={2}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#000000' : '#ffffff',
                      borderColor: isDark ? '#ffffff' : '#000000',
                      borderWidth: 2,
                      color: textColor,
                      fontWeight: 700
                    }}
                    formatter={(val) => [formatCurrency(val, currency), 'Spent']}
                  />
                </RePieChart>
              </ResponsiveContainer>
            </div>

            {/* Category Ranking List */}
            <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              {pieData.map(item => {
                const pct = expense > 0 ? Math.round((item.value / expense) * 100) : 0;
                return (
                  <div
                    key={item.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '10px',
                      fontSize: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          width: '12px',
                          height: '12px',
                          backgroundColor: item.color,
                          display: 'inline-block',
                          border: '1px solid var(--border-strong)'
                        }}
                      />
                      <span style={{ fontWeight: 700 }}>{item.name}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{pct}%</span>
                      <span className="mono-num" style={{ fontWeight: 800 }}>
                        {formatCurrency(item.value, currency)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Financial Health Tip Callout */}
      <div className="card" style={{ background: 'var(--text-primary)', color: 'var(--bg-primary)', padding: '20px', marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <AlertCircle size={18} />
          <strong style={{ textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px' }}>
            Dinarek Smart Insight
          </strong>
        </div>
        <p style={{ fontSize: '13px', lineHeight: 1.6 }}>
          {netBalance > 0
            ? `Great job! You have kept ${formatCurrency(netBalance, currency)} in surplus this month. Consider allocating a portion to your savings limit or an emergency reserve.`
            : `Your expenditures exceed your income by ${formatCurrency(Math.abs(netBalance), currency)}. Review your top categories above and adjust your category limits.`}
        </p>
      </div>
    </div>
  );
}
