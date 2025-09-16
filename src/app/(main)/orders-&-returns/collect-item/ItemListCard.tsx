'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Button, CardWrapper, Row, Table, Typography } from '@/components';
import { useSearchParams } from 'next/navigation';
import { getAddedIssueItems } from '@/store/slices/getAddIssueItem';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { useRouter } from 'next/navigation';
import AddNewItemModal from '../issue-item/[id]/AddNewItemModal';
import ScannedDetailsModal from '../issue-item/[id]/ScannedDetailsModal';

type AddItemTable = {
  id: number;
  item_name: string;
  product_id: string;
  allocatedQuantity?: number | string;
  product_value: string | number;
  images?: { item_sub_image: string }[];
  scanned?: boolean;
};

const AddItemTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const requestId = Number(searchParams.get('issueItemId'));
  const subCategoryId = Number(searchParams.get('id'));
  const [openAddItemModal, setOpenAddItemModal] = useState(false);
  const [openScanDetailModal, setScanDetailModal] = useState(false);
  const { data } = useAppSelector((state) => state.getAddIssueItems);

  const columns: {
    header: string;
    accessor: keyof AddItemTable;
    render?: (value: unknown, row: AddItemTable) => React.ReactNode;
  }[] = [
    { header: 'S.No.', accessor: 'id' },
    {
      header: 'Item Name',
      accessor: 'item_name',
      render: (value, row) => (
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
    { header: 'Product ID', accessor: 'product_id' },
    {
      header: 'Barcode',
      accessor: 'scanned',
      render: () => (
        <Button
          text="Scanned"
          size="xs"
          variant="secondary"
          className="border bg-success/5 text-success border-success py-1 px-2 cursor-auto"
        />
      ),
    },
    { header: 'Value', accessor: 'product_value' },
  ];

  const tableData: AddItemTable[] = useMemo(() => {
    if (!data || !Array.isArray(data.data)) return [];

    return data.data.map((item, index) => {
      const inv = item.inventoryItem;
      return {
        id: index + 1,
        item_name: inv?.item_name || '-',
        product_id: inv?.product_id || '-',
        product_value: inv?.product_value ? `₹${inv.product_value.toFixed(2)}` : '₹0.00',
        images: inv?.images || [],
      };
    });
  }, [data]);

  useEffect(() => {
    if (requestId) {
      dispatch(getAddedIssueItems({ requestId, subCategoryId }));
    }
  }, [dispatch, requestId, subCategoryId]);

  const handleAddItemSubmit = () => setOpenAddItemModal(false);

  return (
    <>
      {openAddItemModal && (
        <AddNewItemModal
          visible={openAddItemModal}
          onClose={() => setOpenAddItemModal(false)}
          onSubmit={handleAddItemSubmit}
          setScanDetailModal={setScanDetailModal}
        />
      )}

      {openScanDetailModal && (
        <ScannedDetailsModal
          onClose={() => setScanDetailModal(false)}
          onSubmit={handleAddItemSubmit}
        />
      )}

      <Typography className="my-3" weight="medium" variant="xl">
        Issue Items
      </Typography>

      <CardWrapper>
        <Table
          showActions
          columns={columns}
          data={tableData}
          onDelete={() => setScanDetailModal(true)}
        />
        <Row>
          <Button
            type="button"
            className="text-slate bg-white hover:bg-white hover:underline p-0 border-none mt-3"
            icon="AddSquareIcon"
            text="Add New"
            variant="ghost"
            onClick={() => setOpenAddItemModal(true)}
          />
          <Row className="justify-end gap-5 mt-2">
            <Typography
              color="text-stone"
              weight="normal"
              variant="xs"
              className="border-r-1 pr-5 border-r-fog"
            >
              Total Item Added: 77/80
            </Typography>
            <Typography weight="medium" variant="sm">
              Total Value: ₹{data?.total_value}.00
            </Typography>
          </Row>
        </Row>
        <Row className="justify-end gap-2 mt-4">
          <Button
            type="button"
            className="px-6"
            text="Cancel"
            variant="ghost"
            onClick={() => router.back()}
          />
          <Button type="button" className="px-9" text="Add" />
        </Row>
      </CardWrapper>
    </>
  );
};

export default AddItemTable;
