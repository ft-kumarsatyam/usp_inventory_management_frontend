'use client';

import React, { useEffect, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Icon } from '@/components';

interface Option {
  label: string;
  value: string;
}

interface MultiSelectProps {
  id: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
  className?: string;
  disabled?: boolean; // ✅ New disabled prop
}

const MultiSelect: React.FC<MultiSelectProps> = ({
  id,
  label,
  required = false,
  placeholder = 'Select options',
  options,
  value,
  onChange,
  error,
  className,
  disabled = false, // ✅ Default false
}) => {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (val: string) => {
    if (disabled) return;
    if (value.includes(val)) {
      onChange(value.filter((v) => v !== val));
    } else {
      onChange([...value, val]);
    }
  };

  const removeChip = (val: string) => {
    if (disabled) return;
    onChange(value.filter((v) => v !== val));
  };

  const selectedLabels = options.filter((opt) => value.includes(opt.value));

  const toggleDropdown = () => {
    if (disabled) return;
    if (!open && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      const dropdownHeight = 240;

      setDropUp(spaceBelow < dropdownHeight);
    }
    setOpen(!open);
  };

  return (
    <div className={twMerge('w-full', className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-alert">*</span>}
        </label>
      )}

      <div ref={ref} className="relative">
        <div
          id={id}
          role="button"
          onClick={toggleDropdown}
          className={twMerge(
            'w-full border rounded-md px-2 py-1.5 flex flex-wrap items-center gap-1 relative',
            disabled
              ? 'bg-gray-100 cursor-not-allowed border-gray-300 text-gray-400'
              : 'cursor-pointer border-silver'
          )}
        >
          {selectedLabels.length === 0 ? (
            <span className="text-gray-400 text-sm">{placeholder}</span>
          ) : (
            selectedLabels.map(({ label, value }) => (
              <div
                key={value}
                className={twMerge(
                  'text-stone text-xs border rounded-full px-3 py-0.5 flex items-center gap-1',
                  disabled ? 'border-gray-300 bg-gray-100' : 'border-silver'
                )}
              >
                {label}
                {!disabled && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeChip(value);
                    }}
                    className="text-stone hover:text-blue-900 focus:outline-none"
                    aria-label={`Remove ${label}`}
                  >
                    <Icon
                      name="Cancel01Icon"
                      size="12"
                      className="text-stone hover:text-slate cursor-pointer"
                    />
                  </button>
                )}
              </div>
            ))
          )}

          <div className="ml-auto flex items-center pointer-events-none">
            <Icon name="ArrowDown01Icon" className="text-stone" />
          </div>
        </div>

        {!disabled && open && (
          <div
            className={twMerge(
              'absolute z-10 w-full max-h-60 overflow-auto bg-white border border-gray-300 rounded-md shadow-md text-sm',
              dropUp ? 'bottom-full mb-1' : 'mt-1 top-full'
            )}
          >
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => toggleOption(opt.value)}
                className={twMerge(
                  'flex justify-between p-3 text-xs cursor-pointer hover:bg-gray-100 text-stone',
                  value.includes(opt.value) ? 'font-medium' : ''
                )}
              >
                {opt.label}
                {value.includes(opt.value) && <Icon name="Tick01Icon" />}
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-alert text-xs mt-1">{error}</p>}
    </div>
  );
};

export default MultiSelect;
