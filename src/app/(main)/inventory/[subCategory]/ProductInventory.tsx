'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { debounce } from 'lodash';
import {
  Button,
  CardWrapper,
  Chip,
  Dropdown,
  Loader,
  NoContent,
  NotificationModal,
  Pagination,
  Row,
  SearchBar,
  Table,
} from '@/components';
import { exportInventoryBySubCategory, SubCategoryItem } from '@/services/inventory';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getSubCategoryItemIdSlice } from '@/store/slices/getSubCategoryItemIdSlice';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { deleteSubCategoryItemSlice } from '@/store/slices/deleteSubCategoryItemIdSlice';
import { getSubCategoryStatsSlice } from '@/store/slices/getSubCategoryStatsSlice';
import { getDistricts } from '@/store/slices/getDistrictSlice';

const DsoProductInventory = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data, categoryFetched } = useAppSelector((state) => state.getSubCategoryItemId);
  const searchParams = useSearchParams();
  const subCategoryId = searchParams.get('subCategoryId');
  const { user } = useAppSelector((state) => state.profile);
  const params = useParams();
  const subCategoryName = params['subCategory'];

  // Filter states
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [condition, setCondition] = useState('');
  const [selectDistrict, setSelectDistrict] = useState('');
  const [status, setStatus] = useState('');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [selectedRowToDelete, setSelectedRowToDelete] = useState<SubCategoryItem | null>(null);
  const [showErrorModal, setShowErrorModal] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [recordsPerPage, setRecordsPerPage] = useState<number>(10);
  const {
    districts,
    loading: districtsLoading,
    fetched: districtsFetched,
  } = useAppSelector((state) => state.districts);
  const [selectedRows, setSelectedRows] = useState<SubCategoryItem[]>([]);

  // Debounce search input
  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSearch(value);
        setCurrentPage(1);
      }, 500),
    []
  );

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  // Fetch data when filters or subCategoryId change
  useEffect(() => {
    if (subCategoryId) {
      dispatch(
        getSubCategoryItemIdSlice({
          subCategoryId: Number(subCategoryId),
          params: {
            search: search || undefined,
            condition: condition || undefined,
            is_status: status || undefined,
            page: currentPage,
            limit: recordsPerPage,
            district_id: selectDistrict ? Number(selectDistrict) : undefined,
          },
        })
      );
    }
  }, [
    dispatch,
    subCategoryId,
    search,
    condition,
    status,
    currentPage,
    recordsPerPage,
    selectDistrict,
  ]);

  useEffect(() => {
    if (!districtsFetched && !districtsLoading && user?.user_level === 2) dispatch(getDistricts());
  }, [dispatch, districtsFetched, districtsLoading, user?.user_level]);

  // Table columns
  const columns: {
    header: string;
    accessor: keyof SubCategoryItem;
    render?: (value: unknown, row: SubCategoryItem) => React.ReactNode;
  }[] = [
    { header: 'Product ID', accessor: 'product_id' },
    {
      header: 'Item Name',
      accessor: 'item_name',
      render: (value, row) => (
        <Row className="justify-start gap-2">
          {row?.images && (
            <CardWrapper className="flex justify-center bg-mist border border-fog p-0.5 rounded h-8 w-8">
              <Image
                src={buildImageUrl(row?.images[0]?.item_sub_image)}
                alt="/bat.png"
                height={24}
                width={24}
                className="max-w-full max-h-full object-contain"
              />
            </CardWrapper>
          )}
          <span>{String(value)}</span>
        </Row>
      ),
    },
    {
      header: 'Condition',
      accessor: 'condition',
      render: (value) => <Chip className="p-0.5" label={value as string} />,
    },
    { header: 'Status', accessor: 'is_status' },
  ];

  const handleView = (row: SubCategoryItem) => {
    const productId = row.id;
    router.push(
      `/inventory/${subCategoryName}/product-details?subCategoryId=${subCategoryId}&id=${productId}`
    );
  };

  const handleDelete = (row: SubCategoryItem) => {
    setSelectedRowToDelete(row);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (selectedRowToDelete) {
      try {
        const result = await dispatch(deleteSubCategoryItemSlice(selectedRowToDelete.id)).unwrap();

        setSuccessMessage(result.message);
        setShowSuccessModal(true);
        setShowDeleteModal(false);
        setSelectedRowToDelete(null);
        if (subCategoryId) {
          dispatch(getSubCategoryStatsSlice(Number(subCategoryId)));
          dispatch(
            getSubCategoryItemIdSlice({
              subCategoryId: Number(subCategoryId),
              params: {
                search: search || undefined,
                condition: condition || undefined,
                is_status: status || undefined,
                page: currentPage,
              },
            })
          );
        }
      } catch (error) {
        const apiMessage = (error as { message?: string })?.message || 'Failed to delete item';
        setErrorMessage(apiMessage);
        setShowErrorModal(true);
        setShowDeleteModal(false);
      }
    }
  };

  const handleSelectionChange = useCallback((rows: SubCategoryItem[]) => {
    setSelectedRows((prev) => {
      // Only update if changed
      const prevIds = prev
        .map((r) => r.id)
        .sort()
        .join(',');
      const nextIds = rows
        .map((r) => r.id)
        .sort()
        .join(',');
      if (prevIds === nextIds) return prev;
      return rows;
    });
  }, []);

  const handleExport = async () => {
    try {
      const ids = selectedRows.length > 0 ? selectedRows.map((row) => row.id).join(',') : undefined;

      const res = await exportInventoryBySubCategory({
        subCategoryId: subCategoryId || '',
        condition: condition || undefined,
        itemName: search || undefined,
        is_status: status || undefined,
        district_id: selectDistrict || undefined,
        ids,
      });

      const blob = new Blob([res], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `inventory_export_${subCategoryId}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed', error);
      setErrorMessage('Failed to export CSV.');
      setShowErrorModal(true);
    }
  };

  return (
    <>
      <Row className="justify-start gap-2 w-full">
        <SearchBar
          className="w-full lg:flex-1"
          value={searchInput}
          onChange={(value) => {
            setSearchInput(value);
            setCurrentPage(1);
            debouncedSearch(value);
          }}
          placeholder="Search"
        />
        <Dropdown
          id="inventory-select-condition"
          className="w-1/6"
          placeholder="Select Condition"
          value={condition}
          onChange={(value) => {
            setCondition(value);
            setCurrentPage(1);
          }}
          options={[
            { label: 'New', value: 'new' },
            { label: 'Used', value: 'used' },
            { label: 'Damaged', value: 'damaged' },
          ]}
        />
        <Dropdown
          id="inventory-select-status"
          className="w-1/6"
          placeholder="Select Status"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setCurrentPage(1);
          }}
          options={[
            { label: 'In Use', value: 'in use' },
            { label: 'In Stock', value: 'in stock' },
            { label: 'Lost', value: 'lost' },
            { label: 'Scrap', value: 'scrap' },
          ]}
        />
        {user?.user_level === 2 && (
          <Dropdown
            id="inventory-select-district"
            className="w-1/6"
            placeholder="Select District"
            value={selectDistrict}
            options={districts.map((district) => ({
              label: district.name,
              value: district.id.toString(),
            }))}
            onChange={(val) => setSelectDistrict(val)}
          />
        )}
        <Button
          size="xs"
          text="Export"
          variant="ghost"
          icon="Download01Icon"
          onClick={handleExport}
        />
      </Row>

      {!categoryFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : (
        <>
          <Table
            showActions
            withCheckbox
            onView={handleView}
            columns={columns}
            data={data?.subCategoryItems ?? []}
            onEdit={
              user?.user_level === 2 || (user?.user_level === 3 && user.category_id === 1)
                ? undefined
                : (row) =>
                    router.push(
                      `/inventory/${subCategoryName}/edit-item?subCategoryId=${subCategoryId}&editSubCategoryId=${row.id}`
                    )
            }
            onDelete={
              user?.user_level === 2 || (user?.user_level === 3 && user.category_id === 1)
                ? undefined
                : (row) => handleDelete(row)
            }
            className="my-3"
            onSelectionChange={handleSelectionChange}
          />
          <Pagination
            totalPages={data?.pagination?.totalPages || 0}
            currentPage={data?.pagination?.currentPage || 0}
            onPageChange={(page) => setCurrentPage(page)}
            onRecordsPerPageChange={(limit) => {
              setRecordsPerPage(limit);
              setCurrentPage(1);
            }}
            recordsPerPage={data?.pagination?.totalItems}
          />
        </>
      )}

      {categoryFetched && !data?.subCategoryItems.length && (
        <NoContent
          icon="CricketBatIcon"
          title="No Item found"
          subtitle="No item match with current filters. You can adjust the filters or add a new Item."
        />
      )}

      {showDeleteModal && (
        <NotificationModal
          type="delete"
          show={showDeleteModal}
          onConfirm={confirmDelete}
          onClose={() => setShowDeleteModal(false)}
          onCancel={() => setShowDeleteModal(false)}
          message="Are you sure you want to delete this inventory?"
        />
      )}

      {showSuccessModal && (
        <NotificationModal
          type="success"
          show={showSuccessModal}
          onConfirm={() => setShowSuccessModal(false)}
          onClose={() => setShowSuccessModal(false)}
          onCancel={() => setShowSuccessModal(false)}
          message={successMessage}
        />
      )}

      {showErrorModal && (
        <NotificationModal
          type="wrong"
          show={showErrorModal}
          onConfirm={() => setShowErrorModal(false)}
          onClose={() => setShowErrorModal(false)}
          onCancel={() => setShowErrorModal(false)}
          message={errorMessage}
        />
      )}
    </>
  );
};

export default DsoProductInventory;
