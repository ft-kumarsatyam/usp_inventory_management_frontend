'use client';
import React from 'react';
import { twMerge } from 'tailwind-merge';

type TextAreaProps = {
  id: string;
  value?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  label?: string;
  labelClass?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  error?: string;
  rows?: number;
};

const TextArea: React.FC<TextAreaProps> = ({
  id,
  value,
  placeholder = '',
  className = '',
  required = false,
  label = '',
  labelClass,
  onChange,
  error,
  rows = 6,
}) => {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className={twMerge('block text-sm font-normal text-abyss mb-1.5', labelClass)}
        >
          {label}
          {required && <span className="text-alert ml-0.5">*</span>}
        </label>
      )}

      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={twMerge(
          'block w-full p-2 placeholder:text-stone text-sm border border-silver rounded-lg text-stone focus:border-stone focus:outline focus:outline-stone resize-none',
          className
        )}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default TextArea;
