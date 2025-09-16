'use client';
import { Pagination, Table, Row, Icon, NoContent, Loader } from '@/components';
import { clearFilter } from '@/store/slices/getWarehouseSubCategoriesByIdSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchWarehouseSubCategories } from '@/store/slices/getWarehouseSubCategoriesByIdSlice';
import { setPage, setLimit } from '@/store/slices/getWarehouseSubCategoriesByIdSlice';
import { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type Product = {
  id: number;
  name: string;
  total: number;
  inStock: number;
  inUse: number;
  new: number;
  damaged: number;
  lost: number;
  category_name: string;
  totalItems: number;
};

export const ProductCodeTable = () => {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const parts = pathname.split('/');
  const warehouseCode = parts[2];
  const searchParams = useSearchParams();
  const getSeachParamswarehouseId = searchParams.get('warehouseId');
  const { data, fetch, filters } = useAppSelector((state) => state.getWarehouseSubCategory);
  const { data: sports } = useAppSelector((state) => state.sports);
  const router = useRouter();

  useEffect(() => {
    if (getSeachParamswarehouseId) {
      dispatch(fetchWarehouseSubCategories({ warehouseId: Number(getSeachParamswarehouseId) }));
    }
  }, [dispatch, getSeachParamswarehouseId]);

  // Define the columns with correct typing
  const columns: { header: string; accessor: keyof Product }[] = [
    { header: 'Name', accessor: 'category_name' },
    { header: 'Total', accessor: 'totalItems' },
    { header: 'In Stock', accessor: 'inStock' },
    { header: 'In Use', accessor: 'inUse' },
    { header: 'New', accessor: 'new' },
    { header: 'Damaged', accessor: 'damaged' },
    { header: 'Lost', accessor: 'lost' },
  ];

  const tableData: Product[] =
    data?.data?.map((item) => ({
      id: item.id,
      name: item.item_label,
      total: item.totalItems,
      category_name: item.category_name,
      totalItems: item.totalItems,
      inStock: item.statusCounts['In stock'] ?? 0,
      inUse: item.statusCounts['In use'] ?? 0,
      new: item.conditionCounts['New'] ?? 0,
      damaged: item.conditionCounts['Damaged'] ?? 0,
      lost: item.statusCounts['Lost'] ?? 0,
    })) || [];

  const handleRemoveFilter = (filterKey: keyof typeof filters) => {
    dispatch(clearFilter(filterKey));
  };

  const handleView = (row: Product) => {
    router.push(
      `/warehouse-management/${warehouseCode}/${row.category_name}?subCategoryId=${row.id}&warehouseId=${getSeachParamswarehouseId}`
    );
  };

  return (
    <>
      {Object.keys(filters).length > 0 && (
        <Row className="flex-wrap justify-start gap-2 text-xs text-ink mb-3">
          {filters.sort_order && (
            <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
              <strong>Sort:</strong> {filters.sort_order === 'asc' ? 'high to low' : 'low to high'}
              <Icon
                size={14}
                onClick={() => handleRemoveFilter('sort_order')}
                name="Cancel01Icon"
              />
            </span>
          )}
          {filters.item_label && (
            <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
              <strong>Label:</strong> {filters.item_label}
              <Icon
                size={14}
                onClick={() => handleRemoveFilter('item_label')}
                name="Cancel01Icon"
              />
            </span>
          )}
          {filters.consumable_type && (
            <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
              <strong>Type:</strong> {filters.consumable_type}
              <Icon
                size={14}
                onClick={() => handleRemoveFilter('consumable_type')}
                name="Cancel01Icon"
              />
            </span>
          )}
          {filters.sport_id && (
            <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
              <strong>Sport:</strong>{' '}
              {sports?.find((sport) => sport.id === Number(filters.sport_id))?.name ??
                filters.sport_id}
              <Icon size={14} onClick={() => handleRemoveFilter('sport_id')} name="Cancel01Icon" />
            </span>
          )}
        </Row>
      )}
      {!fetch ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : (
        <>
          <Table
            showActions
            columns={columns}
            data={tableData}
            limit={8}
            onView={handleView}
            onSelectionChange={(selected) => {
              console.log('Selected Rows:', selected);
            }}
          />

          <Pagination
            totalPages={data?.totalPages ?? 1}
            currentPage={data?.currentPage ?? 1}
            onPageChange={(page) => dispatch(setPage(page))}
            onRecordsPerPageChange={(limit) => dispatch(setLimit(limit))}
            className="mt-3.25"
            recordsPerPage={data?.total}
          />
        </>
      )}
      {fetch && !tableData?.length && (
        <NoContent
          icon="CheckListIcon"
          title="No sub category found in the given warehouse"
          subtitle="No subcategory work  match with current filters. You can adjust the filters or add a new subcategory."
        />
      )}
    </>
  );
};
