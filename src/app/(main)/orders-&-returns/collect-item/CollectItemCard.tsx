'use client';
import { useEffect } from 'react';
import { DetailCard, Row, Typography } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSearchParams } from 'next/navigation';
import { getRequestById } from '@/store/slices/getRequestDetailById';
import { formatDate } from '@/lib/formatDate';

const CollectItemCard = () => {
  const searchParams = useSearchParams();
  const collectId = Number(searchParams.get('collectItemId'));
  const dispatch = useAppDispatch();
  const { data } = useAppSelector((state) => state.requestId);

  const requestFields = [
    { label: 'Requested By', value: data?.requestedBy?.name ?? data?.requestedByDso?.name ?? '-' },
    { label: 'Department', value: data?.requestedBy?.department ?? 'N/A' },
    { label: 'District', value: data?.district_name?.name },
    {
      label: 'Requested Date',
      value: data?.from_date
        ? (() => {
            const d = new Date(data.from_date);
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
    { label: 'Remark By Admin', value: data?.remark_by_admin ?? 'N/A' },
    { label: 'Remark By Inventory Manager', value: data?.remark_by_inventory ?? 'N/A' },
  ];

  useEffect(() => {
    dispatch(getRequestById({ requestId: collectId }));
  }, [dispatch, collectId]);

  return (
    <>
      <DetailCard status={data?.status ?? ''} requestId={String(data?.requestId) ?? ''} columns={4}>
        {requestFields.map(({ label, value }) => (
          <Row key={label} className="flex flex-col items-start justify-start">
            <Typography className="text-gray-500">{label}</Typography>
            <Typography weight="normal" variant="base">
              {String(value)}
            </Typography>
          </Row>
        ))}
      </DetailCard>
    </>
  );
};

export default CollectItemCard;
