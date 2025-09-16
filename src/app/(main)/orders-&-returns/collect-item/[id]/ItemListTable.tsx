'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Button, CardWrapper, Chip, Loader, Row, Table, Typography } from '@/components';
import { useSearchParams } from 'next/navigation';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { getViewIssueItems } from '@/store/slices/getViewIssuedItemDetails';
import ViewItemModal from './ViewItemModal';

type AddItemTable = {
  id: number;
  item_name: string;
  product_id: string;
  allocatedQuantity?: number | string;
  productValue: string | number;
  images?: { item_sub_image: string }[];
  scanned?: boolean;
  condition?: React.JSX.Element | string;
  issue_status?: React.JSX.Element | string;
};

const ViewAllItemTable = () => {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const requestId = Number(searchParams.get('collectItemId'));
  const subCategoryId = Number(searchParams.get('id'));
  const [isViewDetailsOpen, setIsViewDetailsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<AddItemTable | null>(null);
  const { data, addedItemFetched } = useAppSelector((state) => state.getAddIssueItems);
  const collectItemId = searchParams.get('collectItemId');

  const columns = [
    { header: 'S.No.', accessor: 'id' as const },
    {
      header: 'Item Name',
      accessor: 'item_name' as const,
      render: (value: unknown, row: AddItemTable) => (
        <Row className="justify-start items-center gap-2">
          {row?.images?.length ? (
            <CardWrapper className="flex justify-center bg-mist border border-fog p-0.5 rounded h-8 w-8">
              <Image
                src={buildImageUrl(row.images[0].item_sub_image)}
                alt={String(row.item_name)}
                height={24}
                width={24}
                className="max-w-full max-h-full object-contain"
              />
            </CardWrapper>
          ) : (
            <div className="h-8 w-8 bg-mist border border-fog rounded flex items-center justify-center text-xs text-gray-400">
              N/A
            </div>
          )}
          <span>{String(value)}</span>
        </Row>
      ),
    },
    { header: 'Product ID', accessor: 'product_id' as const },
    { header: 'Condition', accessor: 'condition' as const },
    { header: 'Status', accessor: 'issue_status' as const },
    { header: 'Value', accessor: 'productValue' as const },
  ];

  const tableData: AddItemTable[] = useMemo(() => {
    if (!data?.data || !Array.isArray(data.data)) return [];
    return data.data.map((item, index) => {
      const inv = item.inventoryItem;
      return {
        id: index + 1,
        item_name: inv?.item_name || '-',
        product_id: inv?.product_id || '-',
        condition: item?.condition ? (
          <Chip
            className="px-3 py-2"
            label={item?.condition.charAt(0).toUpperCase() + item?.condition.slice(1)}
          />
        ) : (
          '-'
        ),
        issue_status: item?.verified ? (
          <Button
            text="Verified"
            className="py-1.5 px-3.25 pointer-events-none text-success border-1 border-success bg-success/10"
          />
        ) : (
          <Button
            text="Unverified"
            className="py-1.5 px-3.25 pointer-events-none text-stone bg-fog border border-smoke"
          />
        ),
        productValue: inv?.product_value ? `₹${inv.product_value.toFixed(2)}` : '₹0.00',
        images: inv?.images || [],
      };
    });
  }, [data]);

  const handleView = (row: AddItemTable) => {
    setSelectedItem(row);
    setIsViewDetailsOpen(true);
  };

  useEffect(() => {
    if (requestId) {
      dispatch(getViewIssueItems({ requestId, subCategoryId }));
    }
  }, [dispatch, requestId, subCategoryId]);

  return (
    <>
      {isViewDetailsOpen && selectedItem && (
        <ViewItemModal item={selectedItem} onClose={() => setIsViewDetailsOpen(false)} />
      )}

      <Typography className="my-3" weight="medium" variant="xl">
        Issue Items
      </Typography>

      <CardWrapper>
        {!addedItemFetched ? (
          <Row className="justify-center min-h-80">
            <Loader />
          </Row>
        ) : (
          <>
            <Table showActions columns={columns} data={tableData} onView={handleView} />
            <Row className="justify-end gap-5 my-4">
              <Typography
                color="text-stone"
                weight="normal"
                variant="xs"
                className="border-r pr-5 border-r-fog"
              >
                {(() => {
                  const totalQuantity = data?.data?.[0]?.request?.requestItems?.[0]?.quantity ?? 0;
                  const totalCount = data?.count ?? 0;
                  return `Total Added: ${totalCount}/${totalQuantity}`;
                })()}
              </Typography>

              <Typography weight="medium" variant="sm">
                Total Value: ₹{data?.total_value ?? 0}.00
              </Typography>
            </Row>
            <Row className="justify-end">
              <Button
                text="Go Back"
                navigateTo={`/orders-&-returns/collect-item?collectItemId=${collectItemId}`}
              />
            </Row>
          </>
        )}
      </CardWrapper>
    </>
  );
};

export default ViewAllItemTable;
