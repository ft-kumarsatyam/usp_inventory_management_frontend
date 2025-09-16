import { Dispatch, SetStateAction } from 'react';
import Image from 'next/image';
import Barcode from 'react-barcode';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { Column, Modal, Row, Typography } from '@/components';
import { addItemThunk } from '@/store/slices/addNewItem';
import { useSearchParams } from 'next/navigation';
import { getAddedIssueItems } from '@/store/slices/getAddIssueItem';

type ScannedDetailsModalProps = {
  onClose: () => void;
  onSubmit: () => void;
  setAddItemUnsuccessful?: Dispatch<SetStateAction<boolean>>;
  setAddItemSuccessful?: Dispatch<SetStateAction<boolean>>;
  setMessage?: Dispatch<SetStateAction<string>>;
};

const ScannedDetailsModal = ({
  onClose,
  onSubmit,
  setAddItemUnsuccessful,
  setAddItemSuccessful,
  setMessage,
}: ScannedDetailsModalProps) => {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const requestId = Number(searchParams.get('issueItemId'));
  const id = Number(searchParams.get('id'));
  const subCategoryId = Number(searchParams.get('id'));
  const { data } = useAppSelector((state) => state.checkItemToAdd);
  const { user } = useAppSelector((state) => state.profile);

  const handleAddNewItem = async () => {
    if (!data?.item || !user?.id || !requestId) return;

    const payload = {
      request_id: requestId,
      category_id: data.item.sub_category_id,
      inventory_item_id: data.item.id,
      added_by: user.id,
      selected_category_id: id,
    };

    try {
      const result = await dispatch(addItemThunk(payload)).unwrap();

      if (result.success) {
        setMessage?.(result.message || 'Item added successfully');
        onSubmit();
        dispatch(getAddedIssueItems({ requestId, subCategoryId }));
        onClose();
        setTimeout(() => {
          setAddItemSuccessful?.(true);
        }, 300);
      } else {
        setMessage?.(result.message || 'Failed to add item');
        console.error(' Add item failed:', result.message);
        setAddItemUnsuccessful?.(true);
      }
    } catch (error) {
      const err = error as Error;
      setMessage?.(err.message || 'Something went wrong');
      console.error(' Error adding item:', error);
    }
  };

  return (
    <Modal
      title="Scanned Details"
      declineText="Cancel"
      acceptText="Add"
      className="max-w-90"
      onDecline={onClose}
      onAccept={handleAddNewItem}
    >
      <Image
        src={buildImageUrl(data?.item.images[0].item_sub_image)}
        width={172}
        height={172}
        alt="Main Image of the item"
        className="object-contain w-full h-50 rounded-lg border border-fog bg-mist p-1"
      />
      <Row className="pt-3 gap-2">
        {data?.item.images?.slice(1).map((img, index) => (
          <Row key={index} className="justify-center bg-fog rounded w-20 h-20">
            <Image
              key={index + 1}
              src={buildImageUrl(img.item_sub_image)}
              width={48}
              height={48}
              alt={`Image ${index + 2}`}
              className="object-contain max-w-full max-h-full rounded-lg border border-fog bg-mist p-1"
            />
          </Row>
        ))}
      </Row>
      <Typography variant="base" weight="medium" className="my-2">
        {data?.item.item_name}
      </Typography>
      <Row className="justify-start gap-16">
        <Column className="gap-0.5">
          <Typography weight="normal" variant="sm">
            Product ID
          </Typography>
          <Typography weight="normal" color="text-stone" variant="sm">
            {data?.item.product_id}
          </Typography>
        </Column>
        <Column className="gap-0.5">
          <Typography weight="normal" variant="sm">
            Condition
          </Typography>
          <Typography weight="normal" color="text-stone" variant="sm">
            {data?.item.condition
              ? data.item.condition.charAt(0).toUpperCase() +
                data.item.condition.slice(1).toLowerCase()
              : '-'}
          </Typography>
        </Column>
      </Row>
      <div className=" border rounded-lg border-fog mt-2 pb-2">
        <Barcode value={data?.item.product_id || ''} height={55} width={2.2} fontSize={12} />
      </div>
    </Modal>
  );
};

export default ScannedDetailsModal;
