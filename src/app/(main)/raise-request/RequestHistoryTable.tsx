'use client';
import {
  Button,
  CardWrapper,
  Loader,
  NoContent,
  Pagination,
  Row,
  Table,
  Typography,
} from '@/components';
import Chip from '@/components/atoms/Chip';
import type { Column } from '@/components/organisms/Table';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useEffect } from 'react';
import { fetchMyRequests, setPage, setLimit } from '@/store/slices/getMyRequestSlice';
import { District, MyRequest, RequestItem } from '@/services/endUserService';

const RequestHistoryTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data, pagination, page, limit, requestFetched } = useAppSelector(
    (state) => state.getMyRequest
  );

  const capitalizeFirst = (text?: string) =>
    text ? text.charAt(0).toUpperCase() + text.slice(1) : '';

  useEffect(() => {
    dispatch(fetchMyRequests({ page, limit }));
  }, [dispatch, page, limit]);

  useEffect(() => {
    dispatch(setPage(1));
  }, [dispatch]);

  const columns: Column<MyRequest>[] = [
    { header: 'Request ID', accessor: 'requestId' },
    {
      header: 'District',
      accessor: 'district_name',
      render: (district: unknown) => {
        const d = district as District | undefined;
        return <span>{d?.name ?? 'N/A'}</span>;
      },
    },
    {
      header: 'Quantity',
      accessor: 'requestItems',
      render: (quantity: unknown) => {
        const q = quantity as RequestItem | undefined;
        return <span>{q?.quantity ?? 'N/A'}</span>;
      },
    },
    {
      header: 'Requested on',
      accessor: 'createdAt',
      render: (createdAt: unknown) => {
        if (!createdAt) return 'N/A';
        const date = new Date(String(createdAt));
        const day = date.getDate().toString().padStart(2, '0');
        const monthNames = [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ];
        const month = monthNames[date.getMonth()];
        return `${day} ${month}`;
      },
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (value: unknown) => {
        const status = String(value);
        const displayLabel = status === 'in_review' ? 'In Review' : capitalizeFirst(status);
        return <Chip className="p-0.5 px-3" label={displayLabel} />;
      },
    },
  ];

  const handleView = (row: MyRequest) => {
    router.push(`/raise-request/request-raise?id=${row.id}`);
  };

  return (
    <>
      <CardWrapper className="w-full p-2.5">
        <Typography className="text-stone">Raise A Request</Typography>
        <Button
          text="Raise A Request"
          navigateTo="/raise-request/items"
          disabled={data?.[0]?.item_status === 'requested' || data?.[0]?.item_status === 'issued'}
          className={`text-nowrap my-3 ${data?.[0]?.item_status === 'requested' || data?.[0]?.item_status === 'issued' ? 'bg-secondary/40 cursor-not-allowed hover:bg-secondary/40' : 'bg-secondary'}`}
        />
        <Typography variant="xs" weight="normal" className="text-stone">
          You can raise items/equipment requests to Admin
        </Typography>
      </CardWrapper>
      <CardWrapper noShadow noBorder className="h-fit mt-5 space-y-3">
        <Typography variant="base">Requests History</Typography>
        {!requestFetched ? (
          <Row className="justify-center min-h-80">
            <Loader />
          </Row>
        ) : (
          data &&
          data.length > 0 && (
            <>
              <Table showActions columns={columns} data={data} onView={handleView} />
              <Pagination
                totalPages={pagination?.totalPages || 1}
                currentPage={pagination?.currentPage || page}
                onPageChange={(page) => dispatch(setPage(page))}
                onRecordsPerPageChange={(limit) => dispatch(setLimit(limit))}
                recordsPerPage={pagination?.totalRequests}
              />
            </>
          )
        )}

        {requestFetched && !data.length && (
          <NoContent
            icon="PackageSearchIcon"
            title="No Request found"
            subtitle="You haven’t made any requests yet."
          />
        )}
      </CardWrapper>
    </>
  );
};

export default RequestHistoryTable;
