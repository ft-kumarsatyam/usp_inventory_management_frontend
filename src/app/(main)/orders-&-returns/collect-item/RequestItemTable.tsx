'use client';
import React, { useState } from 'react';
import { Button, CardWrapper, NotificationModal, Row, Table, Typography } from '@/components';
import { useAppSelector } from '@/store/hooks';
import { finalCollectionReturn } from '@/services/inventoryManagerService';
import { useRouter } from 'next/navigation';

type RequestItem = {
  id: number;
  name: string;
  quantity: number;
  allocatedQuantity?: string;
  returnQuantity?: string;
  value: string;
  action: React.JSX.Element | string;
};

const RequestItemsTable = () => {
  const { data, requestFetched } = useAppSelector((state) => state.requestId);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [finalCollectionSuccessfull, setFinalCollectionSuccessfull] = useState<boolean>(false);
  const [finalCollectionUnSuccessfull, setFinalCollectionUnSuccessfull] = useState<boolean>(false);
  const router = useRouter();
  const columns: {
    header: string;
    accessor: keyof RequestItem;
  }[] = [
    { header: 'S. No.', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Quantity', accessor: 'quantity' },
    { header: 'Allocated Qty.', accessor: 'allocatedQuantity' },
    { header: 'Returned Qt.', accessor: 'returnQuantity' },
    { header: 'Value', accessor: 'value' },
    { header: 'Action', accessor: 'action' },
  ];

  const handleFinalSubmit = async () => {
    if (!data?.id) return;

    try {
      setLoading(true);
      setMessage(null);

      const response = await finalCollectionReturn({
        requestId: Number(data.id),
      });

      setMessage(response.message || 'Final collection completed successfully!');
      setFinalCollectionSuccessfull(true);
    } catch (err) {
      console.error('Final collection failed:', err);
      setMessage('Something went wrong while finishing the return.');
      setFinalCollectionUnSuccessfull(true);
    } finally {
      setLoading(false);
    }
  };

  const RequestListData: RequestItem[] =
    data?.requestItems?.map((item, i) => ({
      id: i + 1,
      name: item?.category?.category_name,
      quantity: item?.quantity,
      allocatedQuantity: `${item?.allocated_count}/${item?.quantity}`,
      returnQuantity: `${item?.return_quantity}/${item.allocated_count}`,
      value: `₹${item?.allocated_value.toFixed(2)}`,
      action:
        item?.allocated_count > 0 && item?.allocated_count !== item?.return_quantity ? (
          <Button
            text="Collect"
            variant="secondary"
            className="py-1.75 px-3.25"
            navigateTo={`/orders-&-returns/collect-item/${data?.requestId}?collectItemId=${item.request_id}&id=${item.category_id}`}
            // /orders-&-returns/issue-item/${data.requestId}?issueItemId=${item.request_id}&id=${item?.category_id}
          />
        ) : (
          <Button
            text="Collect"
            variant="ghost"
            className="py-1.75 px-3.25 pointer-events-none bg-fog border border-smoke text-smoke"
          />
        ),
    })) ?? [];
  return (
    <CardWrapper className="mt-4">
      <Typography weight="medium" variant="base">
        Requested Items
      </Typography>
      <Table className="mt-3" columns={columns} data={RequestListData}></Table>
      <Row className="justify-end gap-10 mt-4 mr-2">
        {requestFetched && !RequestItemsTable?.length && (
          <>
            <Typography
              color="text-stone"
              weight="normal"
              variant="xs"
              className="border-r-1 pr-10 border-r-fog"
            >
              Total Item Added: {data?.total_allocated_count}/{data?.total_items}
            </Typography>
            <Typography weight="medium" variant="sm">
              Total Value: ₹{data?.total_allocated_value.toFixed(2)}
            </Typography>
          </>
        )}
      </Row>
      {data?.total_allocated_count === data?.total_return_quantity && (
        <Row className="gap-2 justify-end mt-7">
          <Button onClick={() => {}} navigateTo="/orders-&-returns" text="Cancel" variant="ghost" />
          <Button onClick={handleFinalSubmit} text="Finish Return" disabled={loading} />
        </Row>
      )}
      <NotificationModal
        show={finalCollectionSuccessfull}
        type="success"
        message={message ?? ''}
        onClose={() => {
          setFinalCollectionSuccessfull(false);
          router.push('/orders-&-returns');
        }}
      />
      <NotificationModal
        show={finalCollectionUnSuccessfull}
        type="wrong"
        message={message ?? ''}
        onClose={() => {
          setFinalCollectionUnSuccessfull(false);
        }}
      />
    </CardWrapper>
  );
};

export default RequestItemsTable;
