'use client';

import { useEffect, useMemo } from 'react';
import {
  Button,
  CardWrapper,
  Loader,
  NoContent,
  Pagination,
  Row,
  SearchBar,
  Table,
  Typography,
} from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  getReviewRequests,
  setLimit,
  setPage,
  setSearchQuery,
} from '@/store/slices/getReviewRequest';
import { debounce } from 'lodash';

type ItemRequest = {
  id: number;
  requestId: string;
  requestBy: string;
  district: string;
  quantity: string;
  duration: string;
  action: string;
};

const ItemRequestTable = () => {
  const { requests, filters, requestFetched } = useAppSelector((state) => state.reviewRequest);
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.profile);
  const debouncedSearch = useMemo(
    () =>
      debounce((val: string) => {
        dispatch(setSearchQuery(val));
      }, 500),
    [dispatch]
  );

  const columns: { header: string; accessor: keyof ItemRequest }[] = [
    { header: 'Request ID', accessor: 'requestId' },
    { header: 'Requested By', accessor: 'requestBy' },
    { header: 'District', accessor: 'district' },
    { header: 'Quantity', accessor: 'quantity' },
    { header: 'Duration', accessor: 'duration' },
    { header: 'Action', accessor: 'action' },
  ];

  useEffect(() => {
    if (user?.user_level === 2) {
      dispatch(
        getReviewRequests({
          page: filters.page,
          limit: filters.limit,
          ...(filters.search ? { search: filters.search } : {}),
        })
      );
    }
  }, [dispatch, filters.page, filters.limit, filters.search, user?.user_level, user, filters]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const tableData =
    requests?.data?.data?.map((itemRequest) => ({
      id: itemRequest?.id,
      requestId: itemRequest?.requestId,
      requestBy: itemRequest?.requestedBy?.name ?? itemRequest?.requestedByDso?.name ?? '-',
      district: itemRequest?.district_name?.name,
      quantity: itemRequest?.requestItems?.quantity ?? '-',
      duration:
        itemRequest?.duration === 1
          ? String(itemRequest?.duration) + ' Day'
          : String(itemRequest?.duration) + ' Days',
      action: (
        <Button
          className="rounded-lg border border-secondary py-1"
          variant="secondary"
          text="Review"
          navigateTo={`/requests/${itemRequest?.requestId}?requestId=${itemRequest?.id}`}
        />
      ),
    })) ?? [];

  return (
    <>
      {user?.user_level === 2 && (
        <CardWrapper>
          <Typography variant="base">Item Requests</Typography>

          {!requestFetched ? (
            <Row className="justify-center min-h-80">
              <Loader />
            </Row>
          ) : tableData?.length ? (
            <>
              <SearchBar
                className="mt-3"
                placeholder="Search Request ID, District..."
                value={filters.search}
                onChange={(val) => debouncedSearch(val)}
              />
              <Table columns={columns} data={tableData} className="my-3" />
            </>
          ) : (
            <NoContent
              icon="TickDouble03Icon"
              title="No Request found"
              subtitle="There are no review request from any user at the moment."
            />
          )}

          <Pagination
            totalPages={requests?.data?.pagination?.totalPages}
            currentPage={filters?.page}
            onPageChange={(page) => dispatch(setPage(page))}
            onRecordsPerPageChange={(limit) => dispatch(setLimit(limit))}
            recordsPerPage={requests?.data?.pagination?.totalRequests}
          />
        </CardWrapper>
      )}
    </>
  );
};

export default ItemRequestTable;
