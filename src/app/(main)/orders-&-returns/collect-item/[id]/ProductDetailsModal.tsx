import {
  ChooseImage,
  Column,
  Dropdown,
  Input,
  Modal,
  Row,
  TextArea,
  Typography,
} from '@/components';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getCheckItemToAdd } from '@/store/slices/checkItemToAddSlice';
import { getViewIssueItems } from '@/store/slices/getViewIssuedItemDetails';
import { verifyCollectItemThunk } from '@/store/slices/verifyCollectItemSlice';
import Image from 'next/image';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import Barcode from 'react-barcode';
import { z } from 'zod';

type ModalType = 'Product Details' | 'Scanned Details' | 'Verify Manually';

type ProductDetailsModalProps = {
  requestId: string;
  type: ModalType;
  title?: string;
  barcodeId: string;
  visible: boolean;
  onClose: () => void;
  onSubmit?: () => void;
  setVerifyUnsuccessful: Dispatch<SetStateAction<boolean>>;
  setVerifySuccessful: Dispatch<SetStateAction<boolean>>;
};

const defaultModalData = {
  scannedDetails: {
    acceptButtonText: 'Update & Verify',
  },
  verifyManually: {
    acceptButtonText: 'Verify',
  },
};

const verifyItemSchema = z.object({
  requestId: z.string().min(1, 'Request ID is required'),
  inventoryItemId: z.string().min(1, 'Inventory Item ID is required'),
  condition: z.string().min(1, 'Condition is required'),
  remark_by_admin: z
    .string()
    .min(10, 'Remark must have at least 10 characters')
    .max(500, 'Remark must be under 500 characters'),
  image_url: z
    .array(
      z.any().refine((file) => {
        const isFile = typeof window !== 'undefined' && window.File && file instanceof File;
        if (!isFile) return true;
        return ['image/jpeg', 'image/png'].includes(file.type);
      }, 'Only JPEG and PNG images are allowed')
    )
    .length(5, { message: 'All 5 images are required' }),
});

const ProductDetailsModal = ({
  requestId,
  type,
  title,
  onClose,
  barcodeId,
  visible,
  setVerifySuccessful,
  setVerifyUnsuccessful,
}: ProductDetailsModalProps) => {
  const dispatch = useAppDispatch();
  const { data } = useAppSelector((state) => state.checkItemToAdd);
  const [condition, setCondition] = useState('');
  const [remark, setRemark] = useState('');
  const [errors, setErrors] = useState<{
    condition?: string;
    item_sub_image?: string;
    remark_by_admin?: string;
    image_url?: string;
  }>({});

  const [itemSubImages, setItemSubImages] = useState<(File | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);

  useEffect(() => {
    dispatch(getCheckItemToAdd(barcodeId));
    console.log(setItemSubImages);
  }, [dispatch, barcodeId]);

  const validateField = <K extends keyof z.infer<typeof verifyItemSchema>>(
    fieldName: K,
    value: z.infer<typeof verifyItemSchema>[K]
  ) => {
    const filteredImages = itemSubImages.filter((f): f is File => f !== null);

    const partialData: z.infer<typeof verifyItemSchema> = {
      requestId: requestId ?? '',
      inventoryItemId: data?.item?.id?.toString() ?? '',
      condition,
      remark_by_admin: remark,
      image_url: filteredImages,
      [fieldName]: value,
    };

    const result = verifyItemSchema.safeParse(partialData);

    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === fieldName);
      setErrors((prev) => ({
        ...prev,
        [fieldName]: issue ? issue.message : undefined,
      }));
    } else {
      setErrors((prev) => ({ ...prev, [fieldName]: undefined }));
    }
  };

  const handleSubmit = async () => {
    const validFiles = itemSubImages.filter((f): f is File => f !== null);

    const validation = verifyItemSchema.safeParse({
      requestId: requestId ?? '',
      inventoryItemId: data?.item?.id?.toString() ?? '',
      condition,
      remark_by_admin: remark,
      image_url: validFiles,
    });

    if (!validation.success) {
      const newErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path[0];
        newErrors[path] = issue.message;
      });
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      await dispatch(verifyCollectItemThunk(validation.data)).unwrap();

      dispatch(
        getViewIssueItems({
          requestId: Number(requestId),
          subCategoryId: Number(data?.item?.sub_category_id),
        })
      );

      onClose();
      setTimeout(() => {
        setVerifySuccessful(true);
      }, 300);
    } catch (error) {
      console.error('Verification failed:', error);
      setVerifyUnsuccessful(true);
    }
  };

  const handleImageChange = (file: File | null, index: number) => {
    const updated = [...itemSubImages];
    updated[index] = file;
    setItemSubImages(updated);
    validateField(
      'image_url',
      updated.filter((f): f is File => f !== null)
    );
  };
  if (!visible) return null;
  return (
    <Modal
      title={title ? `${title}` : type}
      declineText="Close"
      showAccept={type !== 'Product Details'}
      className="max-w-110"
      onDecline={onClose}
      onAccept={handleSubmit}
      acceptText={
        type === 'Verify Manually'
          ? defaultModalData.verifyManually.acceptButtonText
          : defaultModalData.scannedDetails.acceptButtonText
      }
    >
      <Column className="gap-3">
        <Input
          id={'item-name'}
          label="Item Name"
          value={data?.item?.item_name}
          onChange={() => {}}
          disabled
        />
        <Input
          id={'Product Id'}
          label="Product ID"
          value={data?.item?.product_id}
          onChange={() => {}}
          disabled
        />
        <Column>
          <Typography variant="sm" weight="medium" className="pb-1.5">
            Barcode
          </Typography>
          <Row className="border border-silver rounded-lg bg-mist pl-1  justify-start h-8.5 pointer-events-none">
            {data?.item?.product_id ? (
              <Barcode
                value={data.item.product_id}
                width={1}
                height={13}
                displayValue={false}
                background="#f0f4f8"
              />
            ) : (
              <Typography variant="xs" className="text-gray-500">
                No barcode available
              </Typography>
            )}
          </Row>
        </Column>

        <Column className="align-center justify-center">
          <Typography variant="sm" weight="medium" className="pb-1.5">
            Last Updated Image
          </Typography>
          <Image
            src={buildImageUrl(data?.item.images[0].item_sub_image)}
            width={172}
            height={172}
            alt="Image of the item"
            className="w-full h-50 object-contain rounded-lg border-fog border bg-mist py-5"
          ></Image>
          <Row className="pt-2 justify-start gap-1">
            {data?.item?.images
              ?.slice(1)
              .map((img: { id: number; item_sub_image: string }, index: number) => (
                <Image
                  key={img.id ?? index}
                  src={buildImageUrl(img.item_sub_image)}
                  width={48}
                  height={48}
                  alt={`Image ${index + 1}`}
                  className="w-18 h-18 object-contain rounded-lg border-fog border bg-mist py-2.5"
                />
              ))}
          </Row>

          {type !== 'Product Details' && (
            <Dropdown
              required
              id={'condition'}
              label="Condition"
              value={condition}
              onChange={(val) => {
                setCondition(val);
                validateField('condition', val);
              }}
              placeholder="Select Condition"
              options={[
                { label: 'New', value: 'New' },
                { label: 'Used', value: 'Used' },
                { label: 'Damaged', value: 'Damaged' },
                { label: 'Lost', value: 'Lost' },
              ]}
              className="mt-3"
              error={errors.condition}
            />
          )}
          {type === 'Verify Manually' && (
            <Row className="mt-3 px-0.5">
              <TextArea
                id="remark"
                label="Remark"
                value={remark}
                onChange={(e) => {
                  const val = e.target.value;
                  setRemark(val);
                  validateField('remark_by_admin', val);
                }}
                placeholder="Write remark here.."
                required
                error={errors.remark_by_admin}
              />
            </Row>
          )}

          <Row className="mt-4 gap-2 mr-10">
            {[0, 1, 2, 3, 4].map((i) => (
              <ChooseImage key={i} onChange={(file) => handleImageChange(file, i)} />
            ))}
          </Row>

          {errors.image_url && (
            <Typography variant="xs" className="text-alert mt-1">
              {errors.image_url}
            </Typography>
          )}
        </Column>
      </Column>
    </Modal>
  );
};

export default ProductDetailsModal;
