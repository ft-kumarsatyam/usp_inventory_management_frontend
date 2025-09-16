'use client';
import { CardWrapper, DetailCard, NoContent, Row, Stepper, Table, Typography } from '@/components';
import { useEffect } from 'react';
import { getRequestById } from '@/store/slices/getRequestDetailById';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSearchParams } from 'next/navigation';
import { formatDate } from '@/lib/formatDate';

type Item = {
  id: number;
  name: string;
  quantity: number;
  allocatedQuantity?: number;
};

const RequestItemDetails = () => {
  const searchParams = useSearchParams();
  const requestId = Number(searchParams.get('requestId'));
  const dispatch = useAppDispatch();

  const { data, requestFetched } = useAppSelector((state) => state.requestId);
  const columns: { header: string; accessor: keyof Item }[] = [
    { header: 'S.No.', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Quantity', accessor: 'quantity' },
    ...(data?.status !== 'in_review'
      ? [{ header: 'Allocated Qty.', accessor: 'allocatedQuantity' as const }]
      : []),
  ];

  const ItemListData: Item[] =
    data?.requestItems?.map((item, i) => ({
      id: i + 1,
      name: item?.category?.category_name,
      quantity: item?.quantity,
      ...(data?.status !== 'in_review'
        ? { allocatedQuantity: item?.allocated_count ?? 'N/A' }
        : {}),
    })) ?? [];

  const requestFields = [
    { label: 'Requested By', value: data?.requestedBy?.name ?? data?.requestedByDso?.name ?? '-' },
    { label: 'Department', value: data?.requestedBy?.department ?? 'N/A' },
    { label: 'District', value: data?.district_name?.name },
    {
      label: 'Requested Date',
      value: formatDate(data?.createdAt) ?? '-',
    },
    {
      label: 'Duration',
      value:
        data?.from_date && data?.to_date
          ? `${formatDate(data.from_date)} - ${formatDate(data.to_date)}`
          : '-',
    },
    { label: 'Item Quantity', value: data?.total_items },
    { label: 'Remark By Admin', value: data?.remark_by_admin ?? '-' },
  ];

  const timelineData = (data?.updates ?? []).map((update) => {
    const date = formatDate(update.update_date);
    return {
      date: date,
      title: update.message,
    };
  });

  useEffect(() => {
    dispatch(getRequestById({ requestId }));
  }, [dispatch, requestId]);

  return (
    <Row className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      <DetailCard
        title={`${data?.purpose_of_use || ''} / ${(data?.activity_name || '')
          .split(' ')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')}`}
        status={data?.status ?? ''}
        requestId={data?.requestId ?? ''}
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
        <Table columns={columns} data={ItemListData} />
        {requestFetched && !ItemListData?.length && (
          <NoContent icon="CheckListIcon" title="No Requested item found in the given warehouse" />
        )}
      </CardWrapper>
      <CardWrapper>
        <Typography variant="base">Request Update</Typography>
        <Stepper items={timelineData} />
      </CardWrapper>
    </Row>
  );
};

export default RequestItemDetails;
