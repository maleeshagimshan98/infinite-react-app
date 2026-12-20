/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { JSX } from 'react';

const AutoCompleteItem = (suggestion: string, onSelect?: (suggestion: string) => void): JSX.Element => (
  <div
    key={suggestion}
    className="cursor-pointer px-4 py-2 hover:bg-gray-100"
    onClick={() => onSelect && onSelect(suggestion)}
  >
    {suggestion}
  </div>
);

export { AutoCompleteItem };
