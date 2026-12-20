/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { ReactNode } from 'react';
import type React from 'react';

export type AutoCompleteContainerProps = {
  suggestions: string[];
  onSelect?: (suggestion: string) => void;
  leadingSlot?: ReactNode;
  trailingSlot?: ReactNode;
  render: (suggestion: string, onSelect?: (suggestion: string) => void) => ReactNode;
};

const AutoCompleteContainer: React.FC<AutoCompleteContainerProps> = ({
  suggestions,
  onSelect,
  leadingSlot,
  trailingSlot,
  render,
}) => {
  return (
    <ul>
      {leadingSlot}
      <li>{suggestions.map((suggestion) => render(suggestion, onSelect))}</li>
      {trailingSlot}
    </ul>
  );
};

export { AutoCompleteContainer };
