'use client';
import React from 'react';
import Row from './Row';
import { twMerge } from 'tailwind-merge';
import Typography from './Typography';

type ToggleProps = {
  id: string;
  className?: string;
  label?: string;
  isChecked?: boolean;
  setIsChecked?: React.Dispatch<React.SetStateAction<boolean>>;
  validationError?: string;
  disabled?: boolean;
};

const Toggle: React.FC<ToggleProps> = ({
  id,
  className = '',
  label = 'Warehouse Status',
  isChecked,
  setIsChecked,
  validationError,
  disabled = false,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!disabled) {
      setIsChecked?.(e.target.checked);
    }
  };

  return (
    <Row className={twMerge('justify-start gap-4', className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-abyss">
          {label}
          <span className="ml-1 text-alert">*</span>
        </label>
      )}

      <label htmlFor={id} className="relative inline-block w-11 h-5.5 cursor-pointer">
        <input
          id={id}
          type="checkbox"
          checked={isChecked}
          onChange={handleChange}
          className="sr-only peer"
          aria-label={label}
          disabled={disabled}
        />
        <div
          className={twMerge(
            'w-full h-full bg-silver rounded-full transition-colors duration-300',
            'peer-checked:bg-primary',
            disabled && 'cursor-not-allowed'
          )}
        />
        <div
          className={twMerge(
            'absolute top-0.5 left-1 h-4.5 w-4.5 bg-white rounded-full shadow-sm transition-transform duration-300',
            'peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5'
          )}
        />
      </label>

      {validationError && (
        <Typography variant="xs" className="text-alert">
          {validationError}
        </Typography>
      )}
    </Row>
  );
};

export default Toggle;
