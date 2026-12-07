import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, Plus, Target, PieChart } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';

export default function BottomNav() {
  const { openAddModal } = useBudget();

  return (
    <nav className="bottom-nav">
      <NavLink
        to="/"
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
        end
      >
        <LayoutDashboard size={20} strokeWidth={2.4} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/transactions"
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <ArrowLeftRight size={20} strokeWidth={2.4} />
        <span>Activity</span>
      </NavLink>

      <button
        className="bottom-nav-item nav-item-add"
        onClick={() => openAddModal()}
        aria-label="Add Transaction"
        title="Add Transaction"
      >
        <Plus size={20} strokeWidth={2.4} />
        <span>Add</span>
      </button>

      <NavLink
        to="/budget"
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <Target size={20} strokeWidth={2.4} />
        <span>Limits</span>
      </NavLink>

      <NavLink
        to="/analytics"
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <PieChart size={20} strokeWidth={2.4} />
        <span>Charts</span>
      </NavLink>
    </nav>
  );
}
