'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Loader, NoContent, Row, SearchBar, Table } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { exportDistrictWiseInventory } from '@/services/inventory';
import { getDistrictInventory, setSearchQuery } from '@/store/slices/getDistrictWiseInventory';
import { debounce } from 'lodash';

type Product = {
  id: number;
  district: string;
  total: number;
  in_stock: number;
  in_use: number;
  new: number;
  damaged: number;
  lost: number;
};

const DistrictInventoryTable = () => {
  const [selectedRows, setSelectedRows] = useState<Product[]>([]);
  const { filters } = useAppSelector((state) => state.districtWiseInventory);
  const columns: { header: string; accessor: keyof Product }[] = [
    { header: 'Name', accessor: 'district' },
    { header: 'Total', accessor: 'total' },
    { header: 'In Stock', accessor: 'in_stock' },
    { header: 'In use', accessor: 'in_use' },
    { header: 'Damaged', accessor: 'damaged' },
    { header: 'Lost', accessor: 'lost' },
  ];
  const dispatch = useAppDispatch();
  const { districtInventory, requestFetched } = useAppSelector(
    (state) => state.districtWiseInventory
  );
  const router = useRouter();
  const debouncedSearch = useMemo(
    () =>
      debounce((val: string) => {
        dispatch(setSearchQuery(val));
      }, 500),
    [dispatch]
  );

  const handleSelectionChange = useCallback((rows: Product[]) => {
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

  const handleExport = async () => {
    try {
      const ids = selectedRows.length > 0 ? selectedRows.map((row) => row.id).join(',') : undefined;
      const res = await exportDistrictWiseInventory({
        ids,
        search: filters.search,
      });
      const blob = new Blob([res], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'district_inventory_export.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log('Expor failed', error);
    }
  };

  useEffect(() => {
    dispatch(
      getDistrictInventory({
        page: 1,
        limit: 13,
        ...(filters.search ? { search: filters.search } : {}),
      })
    );
  }, [dispatch, filters]);

  const tableData =
    districtInventory?.data?.map((inventory) => ({
      id: inventory?.district_id,
      district: inventory?.district_name,
      total: inventory?.totalItems,
      in_stock: inventory?.statusCounts['In stock'],
      new: inventory?.conditionCounts['New'],
      in_use: inventory?.statusCounts['In use'],
      damaged: inventory?.conditionCounts['Damaged'],
      lost: inventory?.statusCounts['Lost'],
    })) || [];

  return (
    <>
      <Row className="justify-start gap-3 mb-3 w-full">
        <SearchBar
          className="w-full"
          placeholder="Search by Name"
          value={filters.search}
          onChange={(val) => debouncedSearch(val)}
        />
        {tableData?.length > 0 && (
          <>
            <Button
              size="xs"
              text="Export"
              variant="ghost"
              icon="Download01Icon"
              onClick={handleExport}
            />
          </>
        )}
      </Row>
      {!requestFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : tableData?.length ? (
        <Table
          columns={columns}
          data={tableData}
          withCheckbox
          onView={(row: Product) =>
            router.push(`/dashboard/district-wise-inventory/${row.district}?districtId=${row.id}`)
          }
          showActions
          onSelectionChange={handleSelectionChange}
        />
      ) : (
        <NoContent
          icon="CheckListIcon"
          title="No Inventory found"
          subtitle="There are no  inventory from any user at the moment."
        />
      )}
    </>
  );
};

export default DistrictInventoryTable;
