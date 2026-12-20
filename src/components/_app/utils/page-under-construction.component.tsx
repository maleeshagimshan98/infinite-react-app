/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';
import { Construction } from 'lucide-react';

const PageUnderConstruction: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center bg-yellow-50">
      <div className="max-w-lg rounded-2xl border border-yellow-200 bg-white p-10 text-center shadow-lg">
        <Construction className="mx-auto mb-6 h-20 w-20 text-yellow-500" />
        <h1 className="mb-4 text-4xl font-bold text-gray-800">Page Under Construction</h1>
        <p className="text-lg text-gray-600">
          This page is currently under construction. We're working hard to bring it to life soon!
        </p>
        <p className="mt-4 text-sm text-gray-400">Thank you for your patience.</p>
      </div>
    </div>
  );
};

export { PageUnderConstruction };
