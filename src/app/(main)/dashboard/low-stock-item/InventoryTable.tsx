'use client';

import {
  CardWrapper,
  Icon,
  Loader,
  NoContent,
  Pagination,
  Row,
  SearchBar,
  Table,
} from '@/components';
import FilterPanel from './FilterPanel';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { fetchSubCategoriesWithCount } from '@/store/slices/inventory';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  FetchSubCategoriesDataResponse,
  FetchSubCategoriesWithCountParams,
} from '@/types/DSO/inventory';
import debounce from 'lodash/debounce';

type FlattenedRow = FetchSubCategoriesDataResponse & {
  inStock: number;
  inUse: number;
  newCondition: number;
  damagedCondition: number;
  lostCondition: number;
};

const InventoryTable = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { data, inventoryFetched } = useAppSelector((state) => state.dsoInventory);
  const { data: sports } = useAppSelector((state) => state.sports);
  const { districts } = useAppSelector((state) => state.districts);
  const { warehouses } = useAppSelector((state) => state.warehouse);

  const [recordsPerPage, setRecordsPerPage] = useState<number>(10);

  const [filters, setFilters] = useState<FetchSubCategoriesWithCountParams>({});
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    const queryParams = {
      ...filters,
      sort_order: 'asc',
      sport_id: filters.sport_id ? Number(filters.sport_id) : undefined,
      page: currentPage,
      limit: recordsPerPage,
    };
    dispatch(fetchSubCategoriesWithCount(queryParams));
  }, [dispatch, filters, currentPage, recordsPerPage]);

  const debouncedSearch = useRef(
    debounce((value: string) => {
      setFilters((prev) => {
        const updated = { ...prev };

        if (value.trim()) {
          updated.category_name = value.trim();
        } else {
          delete updated.category_name;
        }

        return updated;
      });
      // setCurrentPage(1);
    }, 500)
  ).current;

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleSearchChange = (value: string) => {
    setCurrentPage(1);
    setSearchTerm(value);
    debouncedSearch(value);
  };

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

  const handleRemoveFilter = (key: keyof FetchSubCategoriesWithCountParams) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    setFilters(newFilters);
    if (key === 'category_name') setSearchTerm('');
  };

  const handleView = (row: FetchSubCategoriesDataResponse) => {
    const categoryName = encodeURIComponent(row.category_name);
    router.push(`/inventory/${categoryName}?subCategoryId=${row.id}`);
  };

  return (
    <>
      <Row className="flex-col lg:flex-row items-start gap-4">
        <CardWrapper className="w-full lg:w-1/3 pb-0 lg:sticky top-0">
          <FilterPanel
            filterValues={filters}
            onChange={setFilters}
            onClearAll={() => {
              setFilters({});
              setSearchTerm('');
              setCurrentPage(1);
            }}
          />
        </CardWrapper>

        <CardWrapper noShadow noBorder className="w-full p-0">
          <Row className="justify-start gap-2 mb-3 w-full">
            <SearchBar
              className="w-full"
              placeholder="Search by Name"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </Row>

          {Object.keys(filters).length > 0 && (
            <Row className="flex-wrap justify-start gap-2 text-xs text-ink">
              {filters.category_name && (
                <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                  <strong>Search Result For: </strong>
                  {filters.category_name}
                  <Icon
                    size={14}
                    onClick={() => handleRemoveFilter('category_name')}
                    name="Cancel01Icon"
                  />
                </span>
              )}
              {filters.district_id && (
                <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                  <strong>District: </strong>
                  {districts?.find((district) => district.id === Number(filters.district_id))?.name}
                  <Icon
                    size={14}
                    onClick={() => handleRemoveFilter('district_id')}
                    name="Cancel01Icon"
                  />
                </span>
              )}
              {filters.sort_order && (
                <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                  <strong>Sort:</strong>{' '}
                  {filters.sort_order === 'asc' ? 'high to low' : 'low to high'}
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
                  <Icon
                    size={14}
                    onClick={() => handleRemoveFilter('sport_id')}
                    name="Cancel01Icon"
                  />
                </span>
              )}
              {filters.warehouse_code && (
                <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                  <strong>Warehouse: </strong>{' '}
                  {warehouses.find((data) => data.code === filters.warehouse_code)?.name}
                  <Icon
                    size={14}
                    onClick={() => handleRemoveFilter('warehouse_code')}
                    name="Cancel01Icon"
                  />
                </span>
              )}
            </Row>
          )}

          {!inventoryFetched ? (
            <Row className="justify-center min-h-80">
              <Loader />
            </Row>
          ) : (
            <>
              <Table
                columns={columns}
                data={tableData}
                className="my-4"
                withCheckbox
                onView={handleView}
                showActions
              />
              <Pagination
                totalPages={data?.totalPages ?? 1}
                currentPage={data?.currentPage ?? 1}
                onPageChange={(page) => setCurrentPage(page)}
                onRecordsPerPageChange={(value) => {
                  setRecordsPerPage(value);
                  setCurrentPage(1);
                }}
                recordsPerPage={data?.total}
              />
            </>
          )}

          {inventoryFetched && !tableData?.length && (
            <NoContent
              icon="CheckListIcon"
              title="No Inventory found"
              subtitle="No Inventory match with current filters. You can adjust the filters or add a new Inventory."
            />
          )}
        </CardWrapper>
      </Row>
    </>
  );
};

export default InventoryTable;
