import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { OrderStatus } from '../types/quickbite';

interface StatusBadgeProps {
  status: OrderStatus;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  Pending: 'text-amber-700 bg-amber-50 border-amber-200',
  Confirmed: 'text-sky-700 bg-sky-50 border-sky-200',
  Preparing: 'text-orange-700 bg-orange-50 border-orange-200',
  'Ready for Pickup': 'text-indigo-700 bg-indigo-50 border-indigo-200',
  'Out for Delivery': 'text-blue-700 bg-blue-50 border-blue-200',
  Delivered: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  Cancelled: 'text-red-700 bg-red-50 border-red-200',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { formatStatus } = useLanguage();
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      {formatStatus(status)}
    </span>
  );
};
