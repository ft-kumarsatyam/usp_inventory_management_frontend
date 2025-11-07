'use client';
import React, { ReactNode, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Button, Chip, Icon } from '../atoms';

export type Column<T> = {
  header: string;
  accessor: keyof T;
  render?: (value: unknown, row: T) => React.ReactNode;
};

type TableProps<T extends { id: string | number; subcategories?: T[] }> = {
  limit?: number;
  columns: Column<T>[];
  data: T[];
  className?: string;
  showActions?: boolean;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onAddSubcategory?: (parent: T) => void;
  onEditSubcategory?: (sub: T, parent: T) => void;
  onDeleteSubcategory?: (sub: T, parent: T) => void;
};

function CategoryTable<T extends { id: string | number; subcategories?: T[] }>({
  limit,
  columns,
  data,
  className = '',
  showActions = false,
  onEdit,
  onDelete,
  onAddSubcategory,
  onEditSubcategory,
  onDeleteSubcategory,
}: TableProps<T>) {
  const [expandedRows, setExpandedRows] = useState<(string | number)[]>([]);

  const toggleRow = (id: string | number) => {
    setExpandedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const hasAnyAction = showActions && (onEdit || onDelete);
  const required_status = ['1', true];
  const formatStatus = (status: string) =>
    required_status.includes(status) ? 'Active' : 'Inactive';

  return (
    <div className={twMerge('relative overflow-x-auto rounded-lg', className)}>
      <table className="w-full text-sm text-left rtl:text-right">
        <thead className="text-white bg-primary">
          <tr>
            <th className="p-2 font-medium w-8"></th>
            {columns.map((column) => (
              <th key={column.header} className="p-2 font-medium text-nowrap">
                {column.header}
              </th>
            ))}
            {hasAnyAction && <th className="p-2 font-medium">Action</th>}
          </tr>
        </thead>
        <tbody>
          {(limit ? data.slice(0, limit) : data).flatMap((row) => {
            const isExpanded = expandedRows.includes(row.id);

            const mainRow = (
              <tr key={`row-${row.id}`} className="border border-fog">
                <td className="p-2">
                  <Icon
                    onClick={() => toggleRow(row.id)}
                    name={isExpanded ? 'SquareArrowUp01Icon' : 'SquareArrowDown01Icon'}
                    className="text-smoke cursor-pointer"
                  />
                </td>
                {columns.map((column) => (
                  <td key={String(column.accessor)} className="p-2 text-slate text-nowrap">
                    {column.render ? (
                      column.render(row[column.accessor], row)
                    ) : column.accessor === 'status' || column.accessor === 'is_status' ? (
                      <Chip label={formatStatus(row[column.accessor] as string)} className="py-1" />
                    ) : (
                      (row[column.accessor] as ReactNode)
                    )}
                  </td>
                ))}
                {hasAnyAction && (
                  <td className="flex gap-2 p-2 py-4 text-slate">
                    {onEdit && (
                      <button onClick={() => onEdit(row)} aria-label="Edit" type="button">
                        <Icon name="PencilEdit02Icon" className="cursor-pointer" />
                      </button>
                    )}
                    {onDelete && (
                      <button onClick={() => onDelete(row)} aria-label="Delete" type="button">
                        <Icon name="Delete03Icon" className="cursor-pointer text-alert" />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );

            const subRows =
              isExpanded &&
              (row.subcategories ?? []).map((sub) => (
                <tr key={`sub-${sub.id}`} className="bg-cloud border border-fog">
                  <td></td>
                  {columns.map((column) => (
                    <td key={String(column.accessor)} className="p-2 py-2 text-sm text-slate">
                      {column.render ? (
                        column.render(sub[column.accessor], sub)
                      ) : column.accessor === 'status' || column.accessor === 'is_status' ? (
                        <Chip
                          label={formatStatus(sub[column.accessor] as string)}
                          className="py-1"
                        />
                      ) : (
                        (sub[column.accessor] as ReactNode)
                      )}
                    </td>
                  ))}
                  {hasAnyAction && (
                    <td className="flex gap-2 p-2 py-4 text-slate">
                      {onEditSubcategory && (
                        <button
                          onClick={() => onEditSubcategory(sub, row)}
                          aria-label="Edit Subcategory"
                          type="button"
                        >
                          <Icon name="PencilEdit02Icon" className="cursor-pointer" />
                        </button>
                      )}
                      {onDeleteSubcategory && (
                        <button
                          onClick={() => onDeleteSubcategory(sub, row)}
                          aria-label="Delete Subcategory"
                          type="button"
                        >
                          <Icon name="Delete03Icon" className="cursor-pointer text-alert" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ));

            const addSubcategoryRow = isExpanded ? (
              <tr key={`add-sub-${row.id}`} className="border border-fog">
                <td></td>
                <td colSpan={columns.length + (hasAnyAction ? 1 : 0)} className="p-2 py-auto">
                  <Button
                    type="button"
                    onClick={() => onAddSubcategory?.(row)}
                    className="text-slate bg-white hover:bg-white hover:underline p-0"
                    icon="AddSquareIcon"
                    text="Add Sub Category"
                  />
                </td>
              </tr>
            ) : null;

            return [mainRow, ...(subRows || []), ...(addSubcategoryRow ? [addSubcategoryRow] : [])];
          })}
        </tbody>
      </table>
    </div>
  );
}

export default CategoryTable;
