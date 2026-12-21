/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';

const statusStyles = {
  completed: { color: 'bg-green-500', text: 'Completed' },
  cancelled: { color: 'bg-red-500', text: 'Cancelled' },
  draft: { color: 'bg-gray-500', text: 'Draft' },
  pending: { color: 'bg-yellow-500', text: 'Pending' },
  inprogress: { color: 'bg-yellow-500', text: 'in-progress' },
  partial: { color: 'bg-yellow-500', text: 'partial' },
  unpaid: { color: 'bg-red-500', text: 'unpaid' },
  paid: { color: 'bg-green-500', text: 'paid' },
} as const;

type StatusType = keyof typeof statusStyles;

type StatusLabelProps = {
  status: StatusType;
};

const StatusLabel: React.FC<StatusLabelProps> = ({ status }) => {
  const { color, text } = statusStyles[status];

  return (
    <div className="flex w-fit items-center space-x-2 rounded-xl bg-gray-100 px-3 py-2">
      <div className={`h-4 w-4 rounded-full ${color}`}></div>
      <span className="text-sm font-medium text-black" style={{ fontFamily: 'Segoe UI' }}>
        {text}
      </span>
    </div>
  );
};

export { StatusLabel };
