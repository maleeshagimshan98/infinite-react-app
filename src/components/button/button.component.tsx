/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type React from 'react';

type ButtonProps = {
  label: string | React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
};

const Button: React.FC<ButtonProps> = ({ label, type = 'button' }) => {
  return (
    <button
      type={type}
      className="w-full rounded-md bg-blue-600 px-4 py-2 text-white transition duration-300 hover:bg-blue-700"
    >
      {label}
    </button>
  );
};

export { Button };
