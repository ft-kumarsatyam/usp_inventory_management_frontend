'use client';

import React, { useState, useEffect, useRef } from 'react';
import Icon from './Icon';
import { twMerge } from 'tailwind-merge';

type SubCategory = {
  id: number;
  parent_id: number;
  category_name: string;
};

type Category = {
  id: number;
  category_name: string;
  subcategories: SubCategory[];
};

type CategorySelectProps = {
  id?: string;
  error?: string;
  label?: string;
  required?: boolean;
  className?: string;
  labelClass?: string;
  placeholder?: string;
  value: Category[];
  onChange?: (mainId: number | null, subId: number | null) => void;
  selectedMainCategoryId?: number | null; // <-- Add this
  selectedSubCategoryId?: number | null; // <-- Add this
  disabled?: boolean;
};

const CategorySelect: React.FC<CategorySelectProps> = ({
  id = 'category',
  error,
  label = 'Category',
  required = false,
  className,
  labelClass,
  value,
  placeholder = 'Select category',
  onChange,
  selectedMainCategoryId,
  selectedSubCategoryId,
  disabled,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedMain, setSelectedMain] = useState<Category | null>(null);
  const [selectedSub, setSelectedSub] = useState<SubCategory | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const toggleOpen = () => setOpen((prev) => !prev);

  const handleMainSelect = (main: Category) => {
    setSelectedMain(main);
    setSelectedSub(null);
  };

  const handleSubSelect = (sub: SubCategory) => {
    setSelectedSub(sub);
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedMain(null);
    setSelectedSub(null);
    onChange?.(null, null);
  };

  useEffect(() => {
    if (selectedMain && selectedSub) {
      onChange?.(selectedMain.id, selectedSub.id);
    }
  }, [onChange, selectedMain, selectedSub]);

  // Prefill selected main and sub-category if props are provided
  useEffect(() => {
    if (selectedMainCategoryId && selectedSubCategoryId && value && value.length > 0) {
      const main = value.find((cat) => cat.id === selectedMainCategoryId) || null;
      const sub = main?.subcategories.find((sub) => sub.id === selectedSubCategoryId) || null;
      setSelectedMain(main);
      setSelectedSub(sub);
    } else if (selectedMainCategoryId && value && value.length > 0) {
      const main = value.find((cat) => cat.id === selectedMainCategoryId) || null;
      setSelectedMain(main);
      setSelectedSub(null);
    }
  }, [selectedMainCategoryId, selectedSubCategoryId, value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasValue = selectedMain && selectedSub;

  return (
    <div className={twMerge('relative w-full text-sm font-medium', className)} ref={ref}>
      {label && (
        <label
          htmlFor={id}
          className={twMerge('block text-sm font-normal text-abyss mb-1.5', labelClass)}
        >
          {label}
          {required && <span className="text-alert ml-0.5">*</span>}
        </label>
      )}

      <button
        id={id}
        type="button"
        onClick={toggleOpen}
        disabled={disabled}
        className={twMerge(
          'text-stone border border-silver rounded-lg text-sm px-3 py-1.5 inline-flex items-center gap-2 min-w-max w-full justify-between cursor-pointer',
          disabled && 'bg-gray-100 cursor-not-allowed text-gray-400'
        )}
      >
        <span className="truncate">
          {hasValue
            ? `${selectedMain?.category_name} / ${selectedSub?.category_name}`
            : placeholder}
        </span>
        <div className="flex gap-1 items-center">
          {hasValue ? (
            <Icon
              name="Cancel01Icon"
              size="14"
              onClick={handleClear}
              className={twMerge('text-stone hover:text-slate', disabled && '!cursor-not-allowed')}
            />
          ) : (
            <Icon name="ArrowDown01Icon" className="text-stone hover:text-slate" />
          )}
        </div>
      </button>

      {open && (
        <div className="absolute z-10 mt-1 w-full bg-white border scroll-hide border-fog rounded-lg shadow max-h-60 overflow-y-auto">
          {value.map((main) => (
            <div key={main.id}>
              <button
                type="button"
                onClick={() => handleMainSelect(main)}
                className="w-full flex justify-between text-left p-3 text-abyss hover:bg-mist"
              >
                {main.category_name}
                {main.subcategories.length && <Icon name="ArrowDown01Icon" />}
              </button>
              {selectedMain?.id === main.id &&
                main.subcategories?.map((sub, index) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => handleSubSelect(sub)}
                    className={`w-full text-left px-6 py-2 text-stone bg-mist flex justify-between ${
                      index === 0 ? 'border-t' : ''
                    } ${index === main.subcategories.length - 1 ? 'border-b' : ''} border-fog`}
                  >
                    {sub.category_name}
                    {selectedSub?.id === sub.id && <Icon name="Tick01Icon" />}
                  </button>
                ))}
            </div>
          ))}
        </div>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default CategorySelect;
