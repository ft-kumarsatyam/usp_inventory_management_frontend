import React, { ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

type CardWrapperProps = {
  children: ReactNode;
  className?: string;
  noShadow?: boolean;
  noBorder?: boolean;
};

const CardWrapper: React.FC<CardWrapperProps> = ({
  children,
  className = '',
  noShadow = false,
  noBorder = false,
}) => {
  return (
    <div
      className={twMerge(
        'bg-white rounded-lg p-4',
        noShadow ? '' : 'shadow-light',
        noBorder ? '' : 'border border-mist',
        className
      )}
    >
      {children}
    </div>
  );
};

export default CardWrapper;
