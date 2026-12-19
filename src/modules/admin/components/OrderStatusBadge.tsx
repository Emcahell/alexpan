import React from 'react';
import type { OrderStatus } from '../../../types/order';
import { STATUS_META } from '../utils/orderStatus';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status, className = '' }) => {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${meta.badgeClass} ${className}`}
    >
      {meta.label}
    </span>
  );
};
