import React from 'react';
import {
  Utensils,
  Home,
  Car,
  Zap,
  Film,
  ShoppingBag,
  HeartPulse,
  GraduationCap,
  PiggyBank,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
  Coins,
  DollarSign,
  ArrowLeftRight
} from 'lucide-react';
import { DEFAULT_CATEGORIES } from '../utils/helpers';

const ICON_MAP = {
  Utensils,
  Home,
  Car,
  Zap,
  Film,
  ShoppingBag,
  HeartPulse,
  GraduationCap,
  PiggyBank,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
  Coins,
  ArrowLeftRight
};

export default function CategoryIcon({ categoryId, size = 18 }) {
  const cat = DEFAULT_CATEGORIES.find(c => c.id === categoryId);
  const IconComponent = cat && ICON_MAP[cat.icon] ? ICON_MAP[cat.icon] : DollarSign;
  const color = cat?.color || 'var(--text-primary)';

  return <IconComponent size={size} color={color} strokeWidth={2.5} />;
}
