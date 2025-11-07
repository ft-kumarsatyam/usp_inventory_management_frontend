import React from 'react';
import { Row, CardWrapper, Typography, Button } from '@/components';

export type Color = 'ocean' | 'emerald' | 'indigo' | 'primary' | 'sunbeam' | 'flame';

export type StatCardProps = {
  label: string;
  value: number;
  icon: string;
  color: Color;
};

const colorClasses: Record<Color, { bg: string; border: string; text: string }> = {
  ocean: {
    bg: 'bg-sky-500/5',
    border: 'border-sky-500/20',
    text: 'text-sky-500',
  },
  emerald: {
    bg: 'bg-emerald-500/5',
    border: 'border-emerald-500/20',
    text: 'text-emerald-500',
  },
  indigo: {
    bg: 'bg-indigo-500/5',
    border: 'border-indigo-500/20',
    text: 'text-indigo-500',
  },
  primary: {
    bg: 'bg-blue-500/5',
    border: 'border-blue-500/20',
    text: 'text-blue-500',
  },
  sunbeam: {
    bg: 'bg-yellow-400/5',
    border: 'border-yellow-400/20',
    text: 'text-yellow-400',
  },
  flame: {
    bg: 'bg-red-500/5',
    border: 'border-red-500/20',
    text: 'text-red-500',
  },
};

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, color }) => {
  const styles = colorClasses[color];

  return (
    <CardWrapper className="min-w-32 w-full">
      <Typography className="text-stone">{label}</Typography>
      <Row className="mt-2 justify-start gap-2 md:gap-4">
        <Button
          className={`p-1.5 cursor-default hover:${styles.bg} ${styles.border} ${styles.bg}`}
          variant="ghost"
          icon={icon}
          iconClassName={styles.text}
          ariaLabel={icon}
        />
        <Typography weight="medium" variant="lg">
          {value}
        </Typography>
      </Row>
    </CardWrapper>
  );
};

export default StatCard;
