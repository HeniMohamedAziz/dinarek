import React from 'react';
import { Banknote, CreditCard, Smartphone, PiggyBank } from 'lucide-react';
import { PAYMENT_ACCOUNTS } from '../utils/helpers';

export default function AccountIcon({ accountId, size = 16 }) {
  const acc = PAYMENT_ACCOUNTS.find(a => a.id === accountId) || PAYMENT_ACCOUNTS[0];
  const color = acc.color;

  switch (acc.id) {
    case 'bank':
      return <CreditCard size={size} color={color} strokeWidth={2.4} />;
    case 'd17':
      return <Smartphone size={size} color={color} strokeWidth={2.4} />;
    case 'savings':
      return <PiggyBank size={size} color={color} strokeWidth={2.4} />;
    case 'cash':
    default:
      return <Banknote size={size} color={color} strokeWidth={2.4} />;
  }
}
