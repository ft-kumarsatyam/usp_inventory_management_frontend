'use client';
import React, { useState, useRef, useEffect } from 'react';
import Icon from './Icon';
import { twMerge } from 'tailwind-merge';

type DropdownOption = {
  label: string;
  value: string;
};

type DropdownProps = {
  id: string;
  options: DropdownOption[];
  placeholder?: string;
  className?: string;
  label?: string;
  required?: boolean;
  labelClass?: string;
  dropdownText?: string;
  value?: string | null;
  onChange?: (value: string) => void;
  error?: string;
  disabled?: boolean;
};

const Dropdown: React.FC<DropdownProps> = ({
  id,
  options,
  placeholder = 'Select an option',
  className = '',
  label,
  required = false,
  labelClass,
  dropdownText,
  value,
  onChange,
  error,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => {
    if (!isOpen && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      const dropdownHeight = 160; // approx dropdown height (adjust as needed)

      if (spaceBelow < dropdownHeight) {
        setDropUp(true);
      } else {
        setDropUp(false);
      }
    }
    setIsOpen(!isOpen);
  };

  const handleSelect = (selectedValue: string) => {
    onChange?.(selectedValue);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.('');
  };

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div ref={ref} className={twMerge('relative inline-block text-left w-full', className)}>
      {label && (
        <label
          htmlFor={id}
          className={twMerge('block text-sm font-normal text-abyss mb-1.5', labelClass)}
        >
          {label}
          {required && <span className="text-alert ml-0.5">*</span>}
        </label>
      )}

      {/* Custom Button UI */}
      <button
        disabled={disabled}
        type="button"
        onClick={toggleDropdown}
        className={twMerge(
          'text-stone border border-silver rounded-lg text-sm px-3 py-1.5 inline-flex items-center gap-2 min-w-max w-full justify-between cursor-pointer',
          dropdownText,
          disabled && 'border border-silver text-stone bg-mist cursor-not-allowed'
        )}
      >
        <span>{selectedOption?.label || placeholder}</span>
        <div className="flex gap-1 items-center">
          {value ? (
            <Icon
              name="Cancel01Icon"
              size="14"
              onClick={handleClear}
              className="text-stone hover:text-slate"
            />
          ) : (
            <Icon name="ArrowDown01Icon" size="18" className="text-stone hover:text-slate" />
          )}
        </div>
      </button>

      {error && (
        <p id={`${id}-error`} className="text-alert text-xs mt-1">
          {error}
        </p>
      )}

      {/* Dropdown Items */}
      {isOpen && (
        <div
          className={twMerge(
            'absolute z-10 w-full overflow-auto bg-white rounded-lg shadow-light',
            dropUp ? 'bottom-full mb-1 max-h-40' : 'mt-1 top-full max-h-40'
          )}
        >
          <ul className={twMerge('py-2 text-sm text-stone', dropdownText)}>
            {options.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className="flex justify-between w-full px-4 py-2 hover:bg-mist cursor-pointer"
                >
                  <span>{option.label}</span>
                  {value === option.value && <Icon name="Tick01Icon" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Dropdown;
