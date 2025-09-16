'use client';

import { useEffect } from 'react';
import { Button, Loader, NoContent, Pagination, Row, Table } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getCollectItemRequest, setLimit, setPage } from '@/store/slices/getCollectItemRequest';

type CollectItem = {
  id: number;
  requestId: string;
  requestBy: string;
  duration: string;
  quantity: string;
  action: string;
};

const CollectItemTable = () => {
  const dispatch = useAppDispatch();
  const { requests, filters, requestFetched } = useAppSelector(
    (state) => state.getCollectItemRequest
  );
  const { user } = useAppSelector((state) => state.profile);

  const columns: { header: string; accessor: keyof CollectItem }[] = [
    { header: 'Request ID', accessor: 'requestId' },
    { header: 'Requested By', accessor: 'requestBy' },
    { header: 'Duration', accessor: 'duration' },
    { header: 'Issued Qt.', accessor: 'quantity' },
    { header: 'Action', accessor: 'action' },
  ];

  useEffect(() => {
    if (user?.category_id === 2) {
      dispatch(
        getCollectItemRequest({
          page: filters.page,
          limit: filters.limit,
        })
      );
    }
  }, [dispatch, filters.page, filters.limit, user?.user_level, user, filters]);

  const tableData =
    requests?.data?.data?.map((itemRequest) => ({
      id: itemRequest?.id,
      requestId: itemRequest?.requestId,
      requestBy: itemRequest?.requestedBy?.name ?? itemRequest?.requestedByDso?.name ?? '-',
      duration:
        itemRequest?.duration === 1
          ? String(itemRequest?.duration) + ' Day'
          : String(itemRequest?.duration) + ' Days',
      quantity: itemRequest?.requestItems?.quantity ?? '-',
      action: (
        <Button
          className="rounded-lg border border-secondary py-1"
          variant="secondary"
          text="Collect"
          navigateTo={`/orders-&-returns/collect-item?collectItemId=${itemRequest?.id}`}
        />
      ),
    })) ?? [];

  return (
    <>
      {!requestFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : tableData?.length ? (
        <>
          <Table columns={columns} data={tableData} className="my-3" />
          <Pagination
            className="!justify-between"
            totalPages={requests?.data?.pagination?.totalPages}
            currentPage={filters?.page}
            onPageChange={(page) => dispatch(setPage(page))}
            onRecordsPerPageChange={(limit) => dispatch(setLimit(limit))}
            recordsPerPage={requests?.data?.pagination?.totalRequests}
          />
        </>
      ) : (
        <NoContent
          icon="InboxDownloadIcon"
          title="No Collected Items Found"
          subtitle="There are currently no items collected by any user."
        />
      )}
    </>
  );
};
export default CollectItemTable;
