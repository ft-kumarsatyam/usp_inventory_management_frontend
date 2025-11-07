import React from 'react';
import { twMerge } from 'tailwind-merge';

type ChipProps = {
  label: string;
  className?: string;
};

const Chip: React.FC<ChipProps> = ({ label, className = '' }) => {
  const normalizedLabel = label.toLowerCase().replace(/\s/g, '_');

  const labelStyles: Record<string, { bgColor: string; textColor: string }> = {
    new: { bgColor: 'bg-success/10', textColor: 'text-success' },
    active: { bgColor: 'bg-success/10', textColor: 'text-success' },
    approved: { bgColor: 'bg-success/10', textColor: 'text-success' },
    damaged: { bgColor: 'bg-alert/10', textColor: 'text-alert' },
    rejected: { bgColor: 'bg-alert/10', textColor: 'text-alert' },
    used: { bgColor: 'bg-warning/10', textColor: 'text-warning' },
    inactive: { bgColor: 'bg-alert/10', textColor: 'text-alert' },
    delete: { bgColor: 'bg-alert/10', textColor: 'text-alert' },
    pending: { bgColor: 'bg-warning/10', textColor: 'text-warning' },
    edit: { bgColor: 'bg-warning/10', textColor: 'text-warning' },
    add: { bgColor: 'bg-primary/10', textColor: 'text-primary' },
    review: { bgColor: 'bg-primary/10', textColor: 'text-primary' },
    in_review: { bgColor: 'bg-primary/10', textColor: 'text-primary' }, // lowercase key
  };

  const { bgColor, textColor } = labelStyles[normalizedLabel] || {
    bgColor: 'bg-alert/10',
    textColor: 'text-alert',
  };

  const baseClasses =
    'inline-flex items-center justify-center font-medium whitespace-nowrap text-xs py-2 min-w-16 rounded-full';

  const finalClasses = twMerge(baseClasses, bgColor, textColor, className);

  return <span className={finalClasses}>{label}</span>;
};

export default Chip;
