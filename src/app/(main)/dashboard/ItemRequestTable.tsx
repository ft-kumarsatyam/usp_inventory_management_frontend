'use client';
import { Button, CardWrapper, Loader, NoContent, Row, Table, Typography } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getReviewRequests } from '@/store/slices/getReviewRequest';
import { useEffect } from 'react';

type ItemRequest = {
  id: number;
  requestId: string;
  requestBy: string;
  quantity: string;
  duration: string;
  action: React.JSX.Element | string;
};

const ItemRequestTable = () => {
  const { user } = useAppSelector((state) => state.profile);
  const { requests, requestFetched } = useAppSelector((state) => state.reviewRequest);
  const dispatch = useAppDispatch();
  const columns: { header: string; accessor: keyof ItemRequest }[] = [
    { header: 'Request ID', accessor: 'requestId' },
    { header: 'Requested By', accessor: 'requestBy' },
    { header: 'Quantity', accessor: 'quantity' },
    { header: 'Duration', accessor: 'duration' },
    { header: 'Action', accessor: 'action' },
  ];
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
  useEffect(() => {
    if (user?.user_level === 2) {
      dispatch(
        getReviewRequests({
          page: 1,
          limit: 5,
        })
      );
    }
  }, [dispatch, user, user?.user_level]);

  return (
    <>
      {user?.user_level === 2 && (
        <CardWrapper className="w-full lg:flex-3">
          {/* Item request Card */}
          <Row className="mb-3">
            <Typography weight="medium">Item Requests</Typography>
            {tableData?.length > 0 && (
              <Row className="gap-2">
                <Button size="xs" text="View All" variant="ghost" navigateTo="/requests" />
              </Row>
            )}
          </Row>
          {!requestFetched ? (
            <Row className="justify-center min-h-80">
              <Loader />
            </Row>
          ) : tableData?.length ? (
            <Table columns={columns} data={tableData} withCheckbox className="text-nowrap" />
          ) : (
            <NoContent
              icon="TickDouble03Icon"
              title="No Request found"
              subtitle="There are no review request from any user at the moment."
            />
          )}
        </CardWrapper>
      )}
    </>
  );
};

export default ItemRequestTable;
