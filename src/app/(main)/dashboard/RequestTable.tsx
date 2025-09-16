'use client';
import { useEffect } from 'react';
import { Button, CardWrapper, Chip, Loader, NoContent, Row, Table, Typography } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getRequests } from '@/store/slices/getAllRequest';
import { FetchRequestParams } from '@/types/request';

type Request = {
  id: number;
  requestId: string;
  requestBy: string;
  quantity: string;
  duration: string;
  status: React.JSX.Element | string;
};

const RequestTable = () => {
  const { user } = useAppSelector((state) => state.profile);
  const { requests, requestFetched } = useAppSelector((state) => state.request);
  const dispatch = useAppDispatch();
  const columns: { header: string; accessor: keyof Request }[] = [
    { header: 'Request ID', accessor: 'requestId' },
    { header: 'Requested By', accessor: 'requestBy' },
    { header: 'Quantity', accessor: 'quantity' },
    { header: 'Duration', accessor: 'duration' },
    { header: 'Status', accessor: 'status' },
  ];

  useEffect(() => {
    const payload: FetchRequestParams = {
      page: 1,
      limit: 5,
    };
    if (user?.user_level === 3) {
      dispatch(getRequests(payload));
    }
  }, [dispatch, user?.user_level]);

  const tableData = requests?.data?.data?.map((itemRequest) => ({
    id: itemRequest?.id,
    requestId: itemRequest?.requestId,
    requestBy: itemRequest?.requestedBy?.name ?? itemRequest?.requestedByDso?.name ?? '-',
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

  return (
    <>
      {user?.user_level === 3 && (
        <CardWrapper className="w-full lg:flex-3">
          {/* Item Request Card */}
          <Row className="mb-3">
            <Typography weight="medium">Requests</Typography>
            {tableData?.length > 0 && (
              <Row className="gap-2">
                <Button size="xs" text="View All" variant="ghost" navigateTo="/inventory" />
              </Row>
            )}
          </Row>

          {!requestFetched ? (
            <Row className="justify-center min-h-80">
              <Loader />
            </Row>
          ) : tableData?.length ? (
            <Table columns={columns} data={tableData} withCheckbox showActions onView={() => {}} />
          ) : (
            <NoContent
              icon="TickDouble03Icon"
              title="No Request found"
              subtitle="There are no request review yet."
            />
          )}
        </CardWrapper>
      )}
    </>
  );
};

export default RequestTable;
