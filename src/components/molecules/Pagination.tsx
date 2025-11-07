'use client';

import { useMemo, useState, useRef, useEffect } from 'react';
import { Button, Icon, Row, Typography } from '../atoms';

interface PaginationProps {
  totalPages: number;
  currentPage: number;
  recordsPerPage?: number;
  onPageChange: (page: number) => void;
  onRecordsPerPageChange?: (value: number) => void;
  className?: string;
}

const getVisiblePages = (current: number, total: number): (number | string)[] => {
  const pages: (number | string)[] = [];

  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  pages.push(1);

  if (current <= 3) {
    pages.push(2, 3, 4);
    pages.push('...');
  } else if (current >= total - 2) {
    pages.push('...');
    pages.push(total - 3, total - 2, total - 1);
  } else {
    pages.push('...');
    pages.push(current - 1, current, current + 1);
    pages.push('...');
  }

  pages.push(total);

  return pages;
};

function CustomSelect({
  options,
  value,
  onChange,
}: {
  options: number[];
  value: number;
  onChange: (value: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOnClickOutside);
    return () => document.removeEventListener('mousedown', closeOnClickOutside);
  }, []);

  useEffect(() => {
    if (open && ref.current && dropdownRef.current) {
      const rect = ref.current.getBoundingClientRect();
      const dropdownHeight = dropdownRef.current.offsetHeight;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      setOpenUpward(dropdownHeight > spaceBelow && spaceAbove > dropdownHeight);
    }
  }, [open]);

  return (
    <div ref={ref} className="relative text-stone text-sm w-16">
      <div
        onClick={() => setOpen((prev) => !prev)}
        className="border border-silver rounded-2xl pl-2.5 pr-8 py-0.5 cursor-pointer bg-white"
      >
        {value}
        <span className="absolute right-2 top-1 pointer-events-none">
          <Icon name="ArrowDown01Icon" />
        </span>
      </div>

      {open && (
        <div
          ref={dropdownRef}
          className={`absolute left-0 right-0 z-10 border scroll-hide rounded border-silver bg-white shadow-md max-h-39 overflow-auto ${
            openUpward ? 'bottom-full mb-1' : 'mt-1'
          }`}
        >
          {options.map((opt) => (
            <div
              key={opt}
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className={`px-2.5 py-1 cursor-pointer ${
                opt === value ? 'bg-secondary text-white' : 'text-stone hover:bg-fog'
              }`}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Pagination({
  totalPages,
  currentPage,
  recordsPerPage,
  onPageChange,
  onRecordsPerPageChange,
  className = '',
}: PaginationProps) {
  const recordsPerPageArray = recordsPerPage
    ? [10, 25, 50, 75, 100].filter(
        (item, index, array) =>
          index < array.findIndex((val) => val > recordsPerPage) + 1 ||
          array.findIndex((val) => val > recordsPerPage) === -1
      )
    : [10, 25, 50, 75, 100];
  const [recordsPerPageState, setRecordsPerPageState] = useState<number>(recordsPerPageArray[0]);

  const visiblePages = useMemo(
    () => getVisiblePages(currentPage, totalPages),
    [currentPage, totalPages]
  );

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  if (totalPages === 0) return null;

  return (
    <Row className={`justify-start py-1 text-sm ${className}`}>
      <Row className="text-sm text-smoke justify-start gap-2 w-1/3">
        <CustomSelect
          options={recordsPerPageArray}
          value={recordsPerPageState}
          onChange={(value) => {
            setRecordsPerPageState(value);
            onPageChange(1);
            onRecordsPerPageChange?.(value);
          }}
        />
        <Typography className="text-stone text-nowrap">Records per page</Typography>
      </Row>

      {/* Center: Pagination */}
      <Row className="items-start gap-2">
        <Row className="gap-2 pr-2">
          <Button
            size="xs"
            variant="ghost"
            icon="ArrowLeftDoubleIcon"
            disabled={currentPage === 1}
            onClick={() => goToPage(1)}
            className={`px-0 rounded-full p-1.75 py-1.75 border border-smoke ${
              currentPage === 1 ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
            }`}
            iconClassName="text-smoke"
          />
          <Button
            size="xs"
            variant="ghost"
            icon="ArrowLeft01Icon"
            disabled={currentPage === 1}
            onClick={() => goToPage(currentPage - 1)}
            className={`px-0 rounded-full p-1.75 py-1.75 border border-smoke ${
              currentPage === 1 ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
            }`}
            iconClassName="text-smoke"
          />
        </Row>

        {visiblePages.map((page, idx) =>
          typeof page === 'number' ? (
            <div
              key={idx}
              onClick={() => goToPage(page)}
              className={`rounded-full px-2.25 py-1.5 min-w-[32px] text-center cursor-pointer
                ${currentPage === page ? 'bg-secondary text-white' : 'border border-fog text-gray-900'}`}
            >
              {page}
            </div>
          ) : (
            <div key={idx} className="px-1.5">
              ...
            </div>
          )
        )}

        <Row className="gap-2 pl-2">
          <Button
            size="xs"
            variant="ghost"
            icon="ArrowRight01Icon"
            onClick={() => goToPage(currentPage + 1)}
            className={`px-0 rounded-full p-1.75 py-1.75 border border-smoke ${
              currentPage === totalPages ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
            }`}
            iconClassName="text-smoke"
          />
          <Button
            size="xs"
            variant="ghost"
            icon="ArrowRightDoubleIcon"
            onClick={() => goToPage(totalPages)}
            className={`px-0 rounded-full p-1.75 py-1.75 border border-smoke ${
              currentPage === totalPages ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
            }`}
            iconClassName="text-smoke"
          />
        </Row>
      </Row>
    </Row>
  );
}
