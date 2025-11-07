'use client';
import React, { ReactNode, useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Checkbox, Icon } from '../atoms';

// Define column type with optional render function
export type Column<T> = {
  header: string;
  accessor: keyof T;
  render?: (value: unknown, row: T) => React.ReactNode;
};

// Table props, requiring id field
type TableProps<T extends { id: string | number }> = {
  limit?: number;
  columns: Column<T>[];
  data: T[];
  className?: string;
  withCheckbox?: boolean;
  onSelectionChange?: (selected: T[]) => void;
  showActions?: boolean;
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onApprove?: (row: T) => void;
  onReject?: (row: T) => void;
};

function Table<T extends { id: string | number }>({
  limit,
  columns,
  data,
  className = '',
  withCheckbox = false,
  onSelectionChange,
  showActions = false,
  onView,
  onEdit,
  onDelete,
  onApprove,
  onReject,
}: TableProps<T>) {
  const [selectedIds, setSelectedIds] = useState<Set<T['id']>>(new Set());
  const hasAnyAction = showActions && (onView || onEdit || onDelete || onApprove || onReject);
  const isAllSelected = data.length > 0 && selectedIds.size === data.length;

  const toggleAll = () => {
    setSelectedIds(isAllSelected ? new Set() : new Set(data.map((row) => row.id)));
  };

  const toggleRow = (id: T['id']) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  useEffect(() => {
    if (onSelectionChange) {
      const selectedRows = data.filter((row) => selectedIds.has(row.id));
      onSelectionChange(selectedRows);
    }
  }, [selectedIds, data, onSelectionChange]);

  return (
    <div className={twMerge('relative overflow-x-auto border border-mist rounded-lg', className)}>
      <table className="w-full text-sm text-left rtl:text-right">
        {/* Table Header */}
        <thead className="text-white bg-primary">
          <tr>
            {withCheckbox && (
              <th className="p-2 py-2">
                <Checkbox
                  id="select-all-users"
                  checked={isAllSelected}
                  onChange={toggleAll}
                  ariaLabel="Select all users"
                />
              </th>
            )}
            {columns.map((column) => (
              <th key={column.header} className="p-2 font-medium">
                {column.header}
              </th>
            ))}
            {hasAnyAction && <th className="p-2 font-medium">Action</th>}
          </tr>
        </thead>

        {/* Table Body */}
        <tbody>
          {(limit ? data.slice(0, limit) : data).map((row, rowIndex) => {
            const isSelected = selectedIds.has(row.id);
            const rowBgColor = rowIndex % 2 !== 0 ? 'bg-cloud border border-mist' : '';

            return (
              <tr key={row.id} className={twMerge(rowBgColor, 'hover:bg-gray-50')}>
                {withCheckbox && (
                  <td className="p-2 py-4">
                    <Checkbox
                      id={`select-single-user-${row.id}`}
                      checked={isSelected}
                      onChange={(e: { stopPropagation: () => void }) => {
                        e.stopPropagation();
                        toggleRow(row.id);
                      }}
                      aria-label="Select row"
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td key={String(column.accessor)} className="p-2 py-2 font-normal text-slate">
                    {column.render
                      ? // If column has a render function, use it
                        column.render(row[column.accessor], row)
                      : // Default rendering
                        (row[column.accessor] as ReactNode)}
                  </td>
                ))}
                {hasAnyAction && (
                  <td className="flex gap-2 p-2 py-4 text-slate">
                    {onView && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onView(row);
                        }}
                        aria-label="View"
                        type="button"
                      >
                        <Icon name="ViewIcon" className="cursor-pointer" />
                      </button>
                    )}
                    {onEdit && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(row);
                        }}
                        aria-label="Edit"
                        type="button"
                      >
                        <Icon name="PencilEdit02Icon" className="cursor-pointer" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(row);
                        }}
                        aria-label="Delete"
                        type="button"
                      >
                        <Icon name="Delete03Icon" className="cursor-pointer text-alert" />
                      </button>
                    )}
                    {onApprove && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onApprove(row);
                        }}
                        aria-label="Approve"
                        type="button"
                      >
                        <Icon
                          name="CheckmarkCircle02Icon"
                          className="cursor-pointer text-success"
                        />
                      </button>
                    )}
                    {onReject && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onReject(row);
                        }}
                        aria-label="Reject"
                        type="button"
                      >
                        <Icon name="CancelCircleIcon" className="cursor-pointer text-alert" />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
