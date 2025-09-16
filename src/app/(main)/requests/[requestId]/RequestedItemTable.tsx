'use client';

import { NoContent, Table } from '@/components';
import { useAppSelector } from '@/store/hooks';
type Item = {
  id: number;
  name: string;
  quantity: number;
  allocatedQuantity?: number;
};

const RequestedItemTable = () => {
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

  return (
    <>
      <Table columns={columns} data={ItemListData} />
      {requestFetched && !ItemListData?.length && (
        <NoContent icon="CheckListIcon" title="No Requested item found in the given warehouse" />
      )}
    </>
  );
};
export default RequestedItemTable;
