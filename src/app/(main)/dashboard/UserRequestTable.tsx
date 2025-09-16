'use client';
import { Button, Loader, NoContent, Row, Table, Typography } from '@/components';
import Chip from '@/components/atoms/Chip';
import type { Column } from '@/components/organisms/Table';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useEffect } from 'react';
import { fetchMyRequests } from '@/store/slices/getMyRequestSlice';
import { District, MyRequest, RequestItem } from '@/services/endUserService';

const UserRequestTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data, requestFetched } = useAppSelector((state) => state.getMyRequest);
  const capitalizeFirst = (text?: string) =>
    text ? text.charAt(0).toUpperCase() + text.slice(1) : '';

  useEffect(() => {
    dispatch(fetchMyRequests({ page: 1, limit: 10 }));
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
      <Row>
        <Typography variant="base">Requests History</Typography>
        {!!data.length && (
          <Button size="xs" text="View All" variant="ghost" navigateTo="/raise-request" />
        )}
      </Row>
      {!requestFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : (
        data &&
        data.length > 0 && (
          <Table
            showActions
            columns={columns}
            data={data}
            onView={handleView}
            className="text-nowrap"
          />
        )
      )}

      {requestFetched && !data.length && (
        <NoContent
          icon="PackageSearchIcon"
          title="No Request found"
          subtitle="You haven’t made any requests yet."
        />
      )}
    </>
  );
};

export default UserRequestTable;
