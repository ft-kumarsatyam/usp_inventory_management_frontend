'use client';

import React from 'react';
import { twMerge } from 'tailwind-merge';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  bgColor?: string;
  className?: string;
  label?: string;
}

const sizeClasses = {
  sm: 'w-6 h-6 border-4',
  md: 'w-8 h-8 border-4',
  lg: 'w-12 h-12 border-8',
};

export default function Loader({
  size = 'md',
  color = 'border-secondary',
  bgColor = 'border-secondary',
  className,
  label = 'Loading...',
}: LoaderProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={twMerge('flex flex-col items-center gap-2', className)}
    >
      <div
        className={twMerge(
          'animate-spin rounded-full border-solid',
          sizeClasses[size],
          bgColor,
          color,
          'border-t-transparent'
        )}
      />
      {label && <span className="text-sm text-gray-600">{label}</span>}
    </div>
  );
}
