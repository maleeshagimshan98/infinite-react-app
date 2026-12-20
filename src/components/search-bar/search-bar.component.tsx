/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { ReactNode } from 'react';
import type React from 'react';
import { useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { AutoCompleteContainer } from '@/components/auto-complete/auto-complete-container.component';
import { AutoCompleteItem } from '@/components/auto-complete/auto-complete-item.component';

export type SearchBarProps = {
  placeholder?: string;
  leadingAutoCompleteSlot?: (search: (query: string) => void) => ReactNode;
  trailingAutoCompleteSlot?: (search: (query: string) => void) => ReactNode;
  autoCompleteSuggestions: string[];
  getAutocompleteSuggestions?: (query: string) => string[];
  searchCallback: (query: string) => void;
};

const SearchBar: React.FC<SearchBarProps> = ({
  searchCallback,
  placeholder,
  leadingAutoCompleteSlot,
  trailingAutoCompleteSlot,
  autoCompleteSuggestions,
  getAutocompleteSuggestions,
}) => {
  const [autoSuggestionVisible, setAutoSuggestionVisible] = useState(false);

  const search = (query: string): void => {
    setAutoSuggestionVisible(false);
    searchCallback(query);
  };

  return (
    <div className="max-w-l relative w-full">
      <input
        type="text"
        id="searchbar"
        placeholder={placeholder || 'Search'}
        className="w-full rounded-md border border-gray-300 py-2 pr-10 pl-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        onChange={(e) => getAutocompleteSuggestions && getAutocompleteSuggestions(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            setAutoSuggestionVisible(false);
            search((e.target as HTMLInputElement).value);
          }
        }}
        onFocus={() => setAutoSuggestionVisible(true)}
        onBlur={() => setAutoSuggestionVisible(false)}
      />
      <FaSearch className="absolute top-1/2 right-3 -translate-y-1/2 transform text-gray-500" />
      {autoCompleteSuggestions.length > 0 && autoSuggestionVisible && (
        <div className='shadow-lg" absolute z-10 w-full rounded-md border border-gray-300 bg-white'>
          {leadingAutoCompleteSlot && leadingAutoCompleteSlot(search)}
          <AutoCompleteContainer render={AutoCompleteItem} suggestions={autoCompleteSuggestions} onSelect={search} />
          {trailingAutoCompleteSlot && trailingAutoCompleteSlot(search)}
        </div>
      )}
    </div>
  );
};

export { SearchBar };
