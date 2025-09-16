'use client';
import { useEffect } from 'react';
import {
  Button,
  CardWrapper,
  Column,
  DetailCard,
  NoContent,
  Row,
  Table,
  Typography,
} from '@/components';
import { getRequestById } from '@/store/slices/getRequestDetailById';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSearchParams } from 'next/navigation';
import { formatDate } from '@/lib/formatDate';
import { useRouter } from 'next/navigation';

type ViewIssuedItem = {
  id: number;
  name: string;
  quantity: number;
  allocatedQuantity?: number | string;
  value: string | number;
  category_id: number;
};

const IssuedItemsDetails = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = Number(searchParams.get('issuedItemId'));
  const dispatch = useAppDispatch();
  const { data, requestFetched } = useAppSelector((state) => state.requestId);
  const columns: { header: string; accessor: keyof ViewIssuedItem }[] = [
    { header: 'S.No.', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Quantity', accessor: 'quantity' },
    { header: 'Allocated Qty.', accessor: 'allocatedQuantity' },
    { header: 'Value', accessor: 'value' },
  ];

  const ItemListData: ViewIssuedItem[] =
    data?.requestItems?.map((item, i) => ({
      id: i + 1,
      name: item?.category?.category_name,
      quantity: item?.quantity,
      allocatedQuantity: `${item.allocated_count}/${item.quantity}`,
      value: `₹ ${item.allocated_value === 0 ? '00.00' : item.allocated_value.toFixed(2)}`,
      action: (
        <Button
          className="rounded-lg border border-secondary py-1"
          variant="secondary"
          text="Add"
          navigateTo={`/orders-&-returns/issue-item/${data.requestId}?issueItemId=${item.request_id}&id=${item?.category_id}`}
        />
      ),
      category_id: item.category_id,
    })) ?? [];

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
    { label: 'Quantity', value: data?.total_items },
    { label: 'Issue Date', value: formatDate(data?.allocated_from_date) },
    { label: 'Return Date', value: formatDate(data?.allocated_to_date) },
    {
      label: 'Allocated Date',
      value: `${formatDate(data?.allocated_from_date)} - ${formatDate(data?.allocated_to_date)}`,
    },
    { label: 'Remark By Admin', value: data?.remark_by_admin },
    { label: 'Remark By Inventory Manager', value: data?.remark_by_inventory },
  ];

  useEffect(() => {
    dispatch(getRequestById({ requestId }));
  }, [dispatch, requestId]);

  return (
    <Column>
      <DetailCard
        title={`${data?.purpose_of_use || ''} / ${(data?.activity_name || '')
          .split(' ')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')}`}
        status={data?.status ?? ''}
        requestId={data?.requestId ?? ''}
        columns={4}
        className="mb-4"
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
        <Typography variant="base">Issued Items</Typography>
        <Table
          showActions
          columns={columns}
          data={ItemListData}
          className="mt-3"
          onView={(row) => {
            router.push(
              `/orders-&-returns/issued-item/${data?.requestId}?issuedItemId=${requestId}&id=${row.category_id}`
            );
          }}
        />
        <Row className="justify-end gap-5 mt-2">
          <Typography
            color="text-stone"
            weight="normal"
            variant="xs"
            className="border-r-1 pr-5 border-r-fog"
          >
            Total Item Quantity: {data?.total_allocated_count}/{data?.total_items}
          </Typography>
          <Typography weight="medium" variant="sm">
            Total Value: ₹{data?.total_allocated_value}.00
          </Typography>
        </Row>
        {requestFetched && !ItemListData?.length && (
          <NoContent icon="CheckListIcon" title="No Requested item found in the given warehouse" />
        )}
      </CardWrapper>
    </Column>
  );
};

export default IssuedItemsDetails;
