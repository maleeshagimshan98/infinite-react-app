/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';

type ConfirmDeleteModalProps = {
  onConfirm: () => void;
  onCancel: () => void;
  itemName?: string;
};

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({ onConfirm, onCancel, itemName }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/30 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-sm rounded-lg bg-white p-6 text-center shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Confirm Delete</h2>
        <p className="mb-4">
          Are you sure you want to delete <strong>{itemName || 'this item'}</strong>?
        </p>
        <div className="flex justify-center gap-4">
          <button onClick={onConfirm} className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700">
            Yes
          </button>
          <button onClick={onCancel} className="rounded bg-gray-300 px-4 py-2 hover:bg-gray-400">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export { ConfirmDeleteModal };
