'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  Button,
  CardWrapper,
  Loader,
  NoContent,
  NotificationModal,
  Row,
  Table,
  Tooltip,
  Typography,
} from '@/components';
import { useSearchParams } from 'next/navigation';
import { getAddedIssueItems } from '@/store/slices/getAddIssueItem';
import AddNewItemModal from './AddNewItemModal';
import ScannedDetailsModal from './ScannedDetailsModal';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { useRouter } from 'next/navigation';
import { removeAddedItem } from '@/services/inventoryManagerService';

type AddItemTable = {
  id: number;
  item_name: string;
  product_id: string;
  allocatedQuantity?: number | string;
  product_value: string | number;
  images?: { item_sub_image: string }[];
  scanned?: boolean;
  inventory_item_id?: number;
};

const AddItemTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const requestId = Number(searchParams.get('issueItemId'));
  const subCategoryId = Number(searchParams.get('id'));
  const [openAddItemModal, setOpenAddItemModal] = useState<boolean>(false);
  const [openScanDetailModal, setScanDetailModal] = useState<boolean>(false);
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState<boolean>(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const { data, addedItemFetched } = useAppSelector((state) => state.getAddIssueItems);
  const [addItemSuccessful, setAddItemSuccessful] = useState<boolean>(false);
  const [addItemUnsuccessful, setAddItemUnsuccessful] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');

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
        inventory_item_id: item.inventory_item_id,
      };
    });
  }, [data]);

  useEffect(() => {
    if (requestId) {
      dispatch(getAddedIssueItems({ requestId, subCategoryId }));
    }
  }, [dispatch, requestId, subCategoryId]);

  const handleDelete = (row: AddItemTable) => {
    setItemToDelete(row?.inventory_item_id ?? null);
    setDeleteConfirmationModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete || !requestId) return;

    try {
      const res = await removeAddedItem(itemToDelete);
      if (res.success) {
        setShowSuccessModal(true);
        dispatch(getAddedIssueItems({ requestId, subCategoryId }));
      }
    } catch (err) {
      console.error('Failed to delete item:', err);
    } finally {
      setDeleteConfirmationModal(false);
      setItemToDelete(null);
    }
  };

  return (
    <>
      {openAddItemModal && (
        <AddNewItemModal
          visible={openAddItemModal}
          onClose={() => setOpenAddItemModal(false)}
          onSubmit={() => setOpenAddItemModal(false)}
          setScanDetailModal={setScanDetailModal}
        />
      )}

      {showSuccessModal && (
        <NotificationModal
          show={true}
          title="Success"
          type="success"
          message="Added item deleted successfully"
          onClose={() => setShowSuccessModal(false)}
        />
      )}

      {deleteConfirmationModal && (
        <NotificationModal
          show={deleteConfirmationModal}
          onClose={() => setDeleteConfirmationModal(false)}
          type="delete"
          title="Delete Item"
          message="Are you sure you want to delete this item"
          onConfirm={() => handleConfirmDelete()}
          onCancel={() => setDeleteConfirmationModal(false)}
        />
      )}

      {openScanDetailModal && (
        <ScannedDetailsModal
          onClose={() => setScanDetailModal(false)}
          onSubmit={() => setOpenAddItemModal(false)}
          setAddItemSuccessful={setAddItemSuccessful}
          setAddItemUnsuccessful={setAddItemUnsuccessful}
          setMessage={setMessage}
        />
      )}

      <Typography className="my-3" weight="medium" variant="xl">
        Issue Items
      </Typography>

      <CardWrapper>
        {!addedItemFetched ? (
          <Row className="justify-center min-h-80">
            <Loader />
          </Row>
        ) : tableData?.length > 0 ? (
          <Table showActions columns={columns} data={tableData} onDelete={handleDelete} />
        ) : (
          <NoContent
            icon="CheckListIcon"
            title="No Item Added"
            subtitle="You haven’t added any items yet. Click “Add New” to get started."
          />
        )}
        <Row>
          <Tooltip
            content={`${data?.data?.[0]?.request?.requestItems?.[0]?.quantity !== data?.count ? '' : `You cannot add more items. Maximum quantity of ${data?.count} reached.`}`}
            className="mt-2"
          >
            <Button
              type="button"
              className="text-slate bg-white hover:bg-white hover:underline p-0 border-none mt-3 
             disabled:text-gray-400 disabled:cursor-not-allowed"
              icon="AddSquareIcon"
              text="Add New"
              variant="ghost"
              onClick={() => setOpenAddItemModal(true)}
              disabled={data?.data?.[0]?.request?.requestItems?.[0]?.quantity === data?.count}
            />
          </Tooltip>
          {data?.data?.[0]?.request?.requestItems?.[0]?.quantity ? (
            <Row className="justify-end gap-5 mt-2">
              <Typography
                color="text-stone"
                weight="normal"
                variant="xs"
                className="border-r-1 pr-5 border-r-fog"
              >
                Total Item Added: {data?.count ?? 0} /{' '}
                {data?.data?.[0]?.request?.requestItems?.[0]?.quantity ?? 0}
              </Typography>
              <Typography weight="medium" variant="sm">
                Total Value: ₹{data?.total_value ?? 0}.00
              </Typography>
            </Row>
          ) : null}
        </Row>
        <Row className="justify-end gap-2 mt-4">
          <Button
            type="button"
            className="px-6"
            text="Cancel"
            variant="ghost"
            onClick={() => router.back()}
          />
          {data?.data?.[0]?.request?.requestItems?.[0]?.quantity ? (
            <Button type="button" className="px-9" text="Add" onClick={() => router.back()} />
          ) : null}
        </Row>
        <NotificationModal
          show={addItemSuccessful}
          type="success"
          message={message || 'Item added successful'}
          onClose={() => setAddItemSuccessful(false)}
        />
        <NotificationModal
          show={addItemUnsuccessful}
          type="wrong"
          message={message || 'Failed to verify item.'}
          onClose={() => setAddItemUnsuccessful(false)}
        />
      </CardWrapper>
    </>
  );
};

export default AddItemTable;
