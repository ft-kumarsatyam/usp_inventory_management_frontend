'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button, CardWrapper, Loader, NoContent, Row, Table, Typography } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchSubCategoriesWithCount } from '@/store/slices/inventory';
import { FetchSubCategoriesDataResponse } from '@/types/DSO/inventory';
import { useRouter } from 'next/navigation';
import { exportInventory } from '@/services/inventory';

type FlattenedRow = FetchSubCategoriesDataResponse & {
  inStock: number;
  inUse: number;
  newCondition: number;
  damagedCondition: number;
  lostCondition: number;
};

export const InventoryTable = () => {
  const [selectedRows, setSelectedRows] = useState<FlattenedRow[]>([]);
  const { data, inventoryFetched } = useAppSelector((state) => state.dsoInventory);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user } = useAppSelector((state) => state.profile);

  const tableData: FlattenedRow[] =
    data?.data?.map((item) => ({
      ...item,
      inStock: item.statusCounts['In stock'],
      inUse: item.statusCounts['In use'],
      newCondition: item.conditionCounts['New'],
      damagedCondition: item.conditionCounts['Damaged'],
      lostCondition: item.statusCounts['Lost'],
    })) || [];

  const columns = [
    { header: 'Name', accessor: 'category_name' },
    { header: 'Total', accessor: 'totalItems' },
    { header: 'In stock', accessor: 'inStock' },
    { header: 'In Use', accessor: 'inUse' },
    { header: 'New', accessor: 'newCondition' },
    { header: 'Damaged', accessor: 'damagedCondition' },
    { header: 'Lost', accessor: 'lostCondition' },
  ] satisfies { header: string; accessor: keyof FlattenedRow }[];

  useEffect(() => {
    const queryParams = {
      page: 1,
      limit: 5,
    };
    if (user?.user_level !== 5) dispatch(fetchSubCategoriesWithCount(queryParams));
  }, [dispatch, user?.user_level]);

  const handleSelectionChange = useCallback((rows: FlattenedRow[]) => {
    setSelectedRows((prev) => {
      const prevIds = prev
        .map((r) => r.id)
        .sort()
        .join(',');
      const newIds = rows
        .map((r) => r.id)
        .sort()
        .join(',');
      return prevIds === newIds ? prev : rows;
    });
  }, []);

  const handleView = (row: FetchSubCategoriesDataResponse) => {
    const categoryName = encodeURIComponent(row.category_name);
    router.push(`/inventory/${categoryName}?subCategoryId=${row.id}`);
  };

  const handleExport = async () => {
    try {
      const ids = selectedRows.length > 0 ? selectedRows.map((row) => row.id).join(',') : undefined;
      const res = await exportInventory({
        ids,
      });
      const blob = new Blob([res], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'inventory_export.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log('Expor failed', error);
    }
  };

  return (
    <>
      {user?.user_level !== 5 && (
        <CardWrapper className="w-full lg:flex-3">
          {/* Inventory Card */}
          <Row className="mb-3">
            <Typography weight="medium">Inventory</Typography>
            <Row className="gap-2">
              {tableData?.length > 0 && (
                <Button
                  size="xs"
                  text="Export"
                  variant="ghost"
                  icon="Download01Icon"
                  onClick={handleExport}
                />
              )}
              {tableData?.length > 0 && (
                <Button size="xs" text="View All" variant="ghost" navigateTo="/inventory" />
              )}
            </Row>
          </Row>
          {!inventoryFetched ? (
            <Row className="justify-center min-h-80">
              <Loader />
            </Row>
          ) : tableData?.length ? (
            <Table
              columns={columns}
              data={tableData}
              withCheckbox
              onView={handleView}
              showActions
              onSelectionChange={handleSelectionChange}
              className="text-nowrap"
            />
          ) : (
            <Row className="items-center justify-center mt-15">
              <NoContent
                icon="CheckListIcon"
                title="No Inventory found"
                subtitle="No Inventory match with current filters. You can adjust the filters or add a new Inventory."
              />
            </Row>
          )}
        </CardWrapper>
      )}
    </>
  );
};
