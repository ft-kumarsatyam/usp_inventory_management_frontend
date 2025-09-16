'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Chip,
  Dropdown,
  Loader,
  NoContent,
  Pagination,
  Row,
  SearchBar,
  Table,
  Typography,
} from '@/components';
import { exportAllRequest } from '@/services/requestService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  getRequests,
  setLimit,
  setPage,
  setSearchQuery,
  setSelectStatus,
} from '@/store/slices/getAllRequest';
import { debounce, isEqual } from 'lodash';
import { useRouter } from 'next/navigation';
import { FetchRequestParams } from '@/types/request';

type AllRequest = {
  id: number;
  requestId: string;
  requestBy: string;
  district: string;
  quantity: string;
  duration: string;
  status: boolean;
};

const AllRequestTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [selectedRequestIds, setSelectedRequestIds] = useState<string[]>([]);
  const { requests, filters, requestFetched } = useAppSelector((state) => state.request);
  const debouncedSearch = useMemo(
    () =>
      debounce((val: string) => {
        dispatch(setSearchQuery(val));
      }, 500),
    [dispatch]
  );

  const columns: { header: string; accessor: keyof AllRequest }[] = [
    { header: 'Request ID', accessor: 'requestId' },
    { header: 'Requested By', accessor: 'requestBy' },
    { header: 'District', accessor: 'district' },
    { header: 'Quantity', accessor: 'quantity' },
    { header: 'Duration', accessor: 'duration' },
    { header: 'Status', accessor: 'status' },
  ];

  useEffect(() => {
    const payload: FetchRequestParams = {
      page: filters.page,
      limit: filters.limit,
      ...(filters.search ? { search: filters.search } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    };

    dispatch(getRequests(payload));
  }, [dispatch, filters.page, filters.limit, filters.search, filters.status]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const tableData = requests?.data?.data?.map((itemRequest) => ({
    id: itemRequest?.id,
    requestId: itemRequest?.requestId,
    requestBy: itemRequest?.requestedBy?.name ?? itemRequest?.requestedByDso?.name ?? '-',
    district: itemRequest?.district_name?.name,
    quantity: itemRequest?.requestItems?.quantity ?? '-',
    duration:
      itemRequest?.duration === 1
        ? String(itemRequest?.duration) + ' Day'
        : String(itemRequest?.duration) + ' Days',
    status: (
      <Chip
        className="p-0.5"
        label={
          itemRequest?.status === 'approved'
            ? 'Approved'
            : itemRequest?.status === 'in_review'
              ? 'In Review'
              : itemRequest?.status === 'rejected'
                ? 'Rejected'
                : 'Cancelled'
        }
      />
    ),
  }));

  const handleExport = async () => {
    try {
      const ids =
        selectedRequestIds.length > 0 ? selectedRequestIds.map((row) => row).join(',') : undefined;
      const res = await exportAllRequest({
        search: filters.search,
        status: filters.status,
        ids,
      });
      const blob = new Blob([res], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Request_All.csv');
      document.body.appendChild(link);
      link.click();
      document.body.appendChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Exports Failed', e);
    }
  };

  return (
    <>
      <Row>
        <Typography variant="base">All Requests</Typography>
        {tableData?.length > 0 && (
          <Button
            size="xs"
            text="Export"
            variant="ghost"
            icon="Download01Icon"
            onClick={handleExport}
          />
        )}
      </Row>

      {!requestFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : tableData?.length ? (
        <>
          <Row className="items-center flex gap-3 justify-center mt-4">
            <SearchBar
              className="w-full lg:flex-1"
              placeholder="Search Request ID, District..."
              value={filters.search}
              onChange={(val) => debouncedSearch(val)}
            />
            <Dropdown
              id="inventory-select-status"
              className="w-1/6"
              placeholder="Select Status"
              options={['Approved', 'Rejected'].map((w) => ({ label: w, value: w }))}
              value={filters.status}
              onChange={(val) => dispatch(setSelectStatus(val))}
            />
          </Row>
          <Table
            showActions
            columns={columns}
            data={tableData}
            className="my-3"
            withCheckbox
            onView={(row) => {
              router.push(`/requests/${row?.requestId}?requestId=${row?.id}`);
            }}
            onSelectionChange={(selected) => {
              const selectedIds = selected.map((row) => row.id);
              if (!isEqual(selectedRequestIds, selectedIds)) {
                setSelectedRequestIds(selectedIds);
              }
            }}
          />
        </>
      ) : (
        <NoContent
          icon="TickDouble03Icon"
          title="No Request found"
          subtitle="There are no request review yet."
        />
      )}

      <Pagination
        totalPages={requests?.data?.pagination?.totalPages}
        currentPage={filters?.page}
        onPageChange={(page) => dispatch(setPage(page))}
        onRecordsPerPageChange={(limit) => dispatch(setLimit(limit))}
        recordsPerPage={requests?.data?.pagination?.totalRequests}
      />
    </>
  );
};

export default AllRequestTable;
