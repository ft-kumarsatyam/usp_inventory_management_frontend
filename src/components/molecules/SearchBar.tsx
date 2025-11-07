'use client';

import React, { useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Icon, Input } from '../atoms';
import '../../app/globals.css';

type SearchBarProps = {
  placeholder?: string;
  className?: string;
  value?: string; // Controlled value
  onChange?: (value: string) => void; // Triggered on every change or clear
  onSearch?: (query: string) => void; // Triggered on Enter key
  noSearchIcon?: boolean;
};

const SearchBar: React.FC<SearchBarProps> = ({
  className = '',
  placeholder = 'Search',
  noSearchIcon = false,
  value = '',
  onChange,
  onSearch,
}) => {
  const [internalValue, setInternalValue] = useState(value);

  // Keep internal state in sync with controlled `value`
  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInternalValue(e.target.value);
    onChange?.(e.target.value); // 🔄 immediately notify parent
    onSearch?.(e.target.value); // 🔥 call onSearch on every change
  };

  const handleClear = () => {
    setInternalValue('');
    onChange?.(''); // 🔥 Notify parent immediately on clear
  };

  return (
    <form
      className={twMerge('', className)}
      autoComplete="off"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="relative">
        {!noSearchIcon && (
          <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
            <Icon name="SearchIcon" className="text-stone" />
          </div>
        )}
        <Input
          type="search"
          id="search"
          value={internalValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          className={`pe-8 ${noSearchIcon ? 'ps-2' : 'ps-10'}`}
        />
        {internalValue && (
          <div
            className="absolute inset-y-0 end-2 flex items-center ps-2 cursor-pointer"
            onClick={handleClear}
          >
            <Icon
              name="Cancel01Icon"
              size="16"
              className="text-stone hover:text-slate placeholder:text-black"
            />
          </div>
        )}
      </div>
    </form>
  );
};

export default SearchBar;
