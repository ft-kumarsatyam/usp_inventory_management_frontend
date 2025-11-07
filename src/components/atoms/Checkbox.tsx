'use client';
import React from 'react';

type SelectAllCheckboxProps = {
  id: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  ariaLabel?: string;
  className?: string;
  label?: string;
  required?: boolean;
};

const Checkbox = ({
  id,
  checked,
  onChange,
  ariaLabel = 'Select all rows',
  className = '',
  label,
  required = false,
}: SelectAllCheckboxProps) => {
  return (
    <div className={`flex items-center ${className}`}>
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={onChange}
        aria-label={ariaLabel}
        required={required}
        className="h-4 w-4 accent-primary cursor-pointer"
      />
      {label && (
        <label htmlFor={id} className="ml-2 cursor-pointer select-none">
          {label}
          {required && <span className="text-alert ml-1">*</span>}
        </label>
      )}
    </div>
  );
};

export default Checkbox;
