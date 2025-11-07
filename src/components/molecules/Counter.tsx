'use client';

import React, { useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Button, Row } from '../atoms';

type CounterProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  className?: string;
};

const Counter: React.FC<CounterProps> = ({
  value,
  onChange,
  min = 0,
  max = Infinity,
  step = 1,
  label,
  className,
}) => {
  const [inputValue, setInputValue] = useState(value.toString());

  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const handleDecrement = () => {
    const newValue = Math.max(value - step, min);
    onChange(newValue);
  };

  const handleIncrement = () => {
    const newValue = Math.min(value + step, max);
    onChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);

    const parsed = parseInt(val, 10);
    if (!isNaN(parsed)) {
      const bounded = Math.max(min, Math.min(max, parsed));
      onChange(bounded);
    }
  };

  const handleBlur = () => {
    const parsed = parseInt(inputValue, 10);
    if (isNaN(parsed)) {
      setInputValue(value.toString());
    } else {
      const bounded = Math.max(min, Math.min(max, parsed));
      onChange(bounded);
      setInputValue(bounded.toString());
    }
  };

  return (
    <Row className={twMerge('gap-2 justify-start', className)}>
      {label && <span className="text-sm font-medium">{label}</span>}

      <Button
        icon="Remove01Icon"
        variant="ghost"
        iconClassName="p-0 text-abyss"
        iconSize={16}
        className={`p-1 bg-white ${value <= min ? 'cursor-not-allowed opacity-50 bg-fog' : 'cursor-pointer'}`}
        onClick={handleDecrement}
        ariaLabel="Decrease quantity"
        disabled={value <= min}
      />

      <input
        type="number"
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleBlur}
        min={min}
        max={max}
        className="w-1/3 py-0.5 rounded-md bg-secondary/10 text-secondary border border-secondary text-center"
      />

      <Button
        icon="Add01Icon"
        variant="ghost"
        iconClassName="p-0 text-abyss"
        iconSize={16}
        className={`p-1 bg-white ${value >= max ? 'cursor-not-allowed opacity-50 bg-fog' : 'cursor-pointer'}`}
        onClick={handleIncrement}
        ariaLabel="Increase quantity"
        disabled={value >= max}
      />
    </Row>
  );
};

export default Counter;
