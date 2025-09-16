'use client';
import { useCallback, useEffect, useState } from 'react';
import { Button, CardWrapper, Loader, NoContent, Row, Table, Typography } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getDistrictInventory } from '@/store/slices/getDistrictWiseInventory';
import { exportDistrictWiseInventory } from '@/services/inventory';
import { useRouter } from 'next/navigation';

type Product = {
  id: number;
  district: string;
  total: number;
  in_stock: number;
  in_use: number;
  damaged: number;
  lost: number;
};

const DistrictInventory = () => {
  const [selectedRows, setSelectedRows] = useState<Product[]>([]);
  const { user } = useAppSelector((state) => state.profile);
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
    if (user?.user_level === 2) dispatch(getDistrictInventory({ page: 1, limit: 5 }));
  }, [dispatch, user?.user_level]);

  const tableData =
    districtInventory?.data?.map((inventory) => ({
      id: inventory?.district_id,
      district: inventory?.district_name,
      total: inventory?.totalItems,
      in_stock: inventory?.statusCounts['In stock'],
      in_use: inventory?.statusCounts['In use'],
      damaged: inventory?.conditionCounts['Damaged'],
      lost: inventory?.statusCounts['Lost'],
    })) || [];

  return (
    <>
      {user?.user_level === 2 && (
        <CardWrapper className="w-full lg:flex-3">
          {/* District wise Inventory Card */}
          <Row className="mb-3">
            <Typography weight="medium">District Wise Inventory</Typography>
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
                <Button
                  size="xs"
                  text="View All"
                  variant="ghost"
                  navigateTo="/dashboard/district-wise-inventory"
                />
              )}
            </Row>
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
                router.push(
                  `/dashboard/district-wise-inventory/${row.district}?districtId=${row.id}`
                )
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
        </CardWrapper>
      )}
    </>
  );
};

export default DistrictInventory;
