'use client';
import { useEffect, useMemo, useState } from 'react';
import {
  CardWrapper,
  Column,
  DetailCard,
  NotificationModal,
  Row,
  Stepper,
  Table,
  Typography,
} from '@/components';
import type { Column as TableColumn } from '@/components/organisms/Table';
import { formatDate } from '@/lib/formatDate';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { cancelRequestThunk } from '@/store/slices/cancelRequest';
import { getRequestById } from '@/store/slices/getRequestDetailById';
import { useRouter, useSearchParams } from 'next/navigation';

type Request = {
  id: number;
  name: string;
  quantity: number;
  allocatedQty: number;
};

const RequestDetails = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = searchParams.get('id');
  const dispatch = useAppDispatch();
  const { data } = useAppSelector((state) => state.requestId);
  const [showCancelRequestModal, setShowCancelRequestModal] = useState<boolean>(false);
  const [showCancelRequestModalSuccess, setShowCancelRequestModalSuccess] =
    useState<boolean>(false);

  useEffect(() => {
    if (requestId) {
      dispatch(getRequestById({ requestId: Number(requestId) }));
    }
  }, [dispatch, requestId]);

  const RequestItems: Request[] = useMemo(() => {
    if (!data?.requestItems) return [];
    return data.requestItems.map((item) => ({
      id: item.id,
      name: item.category?.category_name ?? '-',
      quantity: item.quantity,
      allocatedQty: item.allocated_count ?? 0,
    }));
  }, [data]);

  const columns: TableColumn<Request>[] = [
    { header: 'S. NO.', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Quantity', accessor: 'quantity' },
    { header: 'Allocated Qty', accessor: 'allocatedQty' },
  ];

  const requestFields = [
    { label: 'Requested By', value: data?.requestedBy?.name ?? data?.requestedByDso?.name ?? '-' },
    { label: 'Department', value: data?.requestedBy?.department ?? 'N/A' },
    { label: 'District', value: data?.district_name?.name },
    {
      label: 'Requested Date',
      value: data?.updatedAt
        ? (() => {
            const d = new Date(data.updatedAt);
            const day = d.toLocaleDateString('en-US', { day: '2-digit' });
            const month = d.toLocaleDateString('en-US', { month: 'long' });
            const year = d.getFullYear();
            return `${day} ${month}, ${year}`;
          })()
        : '-',
    },
    {
      label: 'Duration',
      value:
        data?.from_date && data?.to_date
          ? `${formatDate(data.from_date)} - ${formatDate(data.to_date)}`
          : '-',
    },
    { label: 'Item Quantity', value: data?.total_items },
    ...(data?.remark_by_admin && data.status !== 'rejected'
      ? [
          {
            label: 'Allocated Date',
            value:
              data?.allocated_from_date && data?.allocated_to_date
                ? `${formatDate(data.allocated_from_date)} - ${formatDate(data.allocated_to_date)}`
                : '-',
          },
        ]
      : []),
    ...(data?.remark_by_admin ? [{ label: 'Remark By Admin', value: data.remark_by_admin }] : []),
    ...(data?.remark_by_inventory
      ? [{ label: 'Remark By Inventory Manager', value: data?.remark_by_inventory ?? 'N/A' }]
      : []),
  ];

  const timelineData = (data?.updates ?? []).map((update) => {
    const date = formatDate(update.update_date);
    return {
      date: date,
      title: update.message,
    };
  });

  const handleCancelRequest = () => {
    if (requestId) {
      dispatch(cancelRequestThunk(Number(requestId)))
        .unwrap()
        .then(() => {
          setShowCancelRequestModal(false);
          setShowCancelRequestModalSuccess(true);
        });
    }
  };

  return (
    <Column className="gap-4">
      {showCancelRequestModal && (
        <NotificationModal
          show={showCancelRequestModal}
          type="delete"
          title="Cancel Request"
          message="Are you sure you want to cancel this request?"
          onCancel={() => setShowCancelRequestModal(false)}
          onConfirm={handleCancelRequest}
          onClose={() => {
            setShowCancelRequestModal(false);
            router.back();
          }}
        />
      )}
      {showCancelRequestModalSuccess && (
        <NotificationModal
          show={showCancelRequestModalSuccess}
          type="success"
          title="Cancel Request"
          message="Request cancelled successfully"
          onCancel={() => setShowCancelRequestModalSuccess(false)}
          onClose={() => {
            setShowCancelRequestModalSuccess(false);
            router.back();
          }}
        />
      )}
      <Row className="gap-4 items-start grid grid-cols-1 lg:grid-cols-2">
        <DetailCard
          title={`${data?.purpose_of_use || ''} / ${(data?.activity_name || '')
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')}`}
          status={data?.status ?? ''}
          requestId={data?.requestId ?? ''}
          cancelRequest={
            data?.remark_by_inventory || data?.status === 'cancelled' || data?.status === 'rejected'
              ? false
              : true
          }
          onAccept={() => {
            setShowCancelRequestModal(true);
          }}
          className="mb-2"
        >
          {requestFields.map(({ label, value }) => (
            <Row key={label} className="flex flex-col items-start justify-start">
              <Typography className="text-gray-500">{label}</Typography>
              <Typography weight="normal" variant="base">
                {String(value)}
              </Typography>
            </Row>
          ))}
        </DetailCard>
        <CardWrapper>
          <Table columns={columns} data={RequestItems} />
        </CardWrapper>
      </Row>
      <CardWrapper className="w-full lg:w-1/2">
        <Typography variant="base">Request Update</Typography>
        <Stepper items={timelineData} />
      </CardWrapper>
    </Column>
  );
};

export default RequestDetails;
