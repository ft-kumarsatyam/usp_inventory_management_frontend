'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Barcode from 'react-barcode';
import {
  Button,
  CardWrapper,
  Column,
  Dropdown,
  Input,
  Row,
  Typography,
  TextArea,
  CategorySelect,
  FileUploadField,
  NotificationModal,
  ImageUpload,
  Tooltip,
} from '@/components';
import { addItemFormSchema } from '@/schemas/addItem.schema';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getCategory } from '@/store/slices/getCategorySlice';
import { getWarehouse } from '@/store/slices/getWarehouseSlice';
import { fetchBarcode } from '@/store/slices/barcodeSlice';
import { useSearchParams } from 'next/navigation';
import { getProductDetailsSlice } from '@/store/slices/getProductDetailsSlice';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { updateItem } from '@/store/slices/editItemSlice';
import isEqual from 'lodash/isEqual';

type AddItemFormData = z.infer<typeof addItemFormSchema>;

type AddItemFormProps = {
  onSuccess?: () => void;
};

export const EditItemForm: React.FC<AddItemFormProps> = ({ onSuccess }) => {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.barcode);
  const router = useRouter();
  const [showError, setShowError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const {
    warehouses,
    loading: warehouseLoading,
    fetched: warehouseFetched,
  } = useAppSelector((state) => state.warehouse);
  const {
    category,
    loading: categoryLoading,
    fetched: categoryFetched,
  } = useAppSelector((state) => state.getCategory);
  const [initialFormData, setInitialFormData] = useState<AddItemFormData | null>(null);

  const [formData, setFormData] = useState<AddItemFormData>({
    item_name: '',
    serial_number: '',
    hsn_code: undefined as unknown as number,
    warehouse_id: '',
    category_id: 0,
    sport_type: '',
    item_label: '',
    item_type: '',
    condition: '',
    purchase_date: '',
    product_value: 0,
    upload_invoice: '',
    upload_product_description_sheet_url: '',
    item_description: '',
    product_specification: '',
    product_id: '',
    item_sub_image: [null, null, null, null],
    sub_category_id: 0,
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof AddItemFormData, string>>>({});

  const searchParams = useSearchParams();
  const editSubCategoryId = searchParams.get('editSubCategoryId');

  useEffect(() => {
    if (editSubCategoryId) {
      dispatch(getProductDetailsSlice(editSubCategoryId));
    }
  }, [dispatch, editSubCategoryId]);

  const { data } = useAppSelector((state) => state.getProductDetail);

  const capitalizeCondition = (condition: string) => {
    return condition.charAt(0).toUpperCase() + condition.slice(1).toLowerCase();
  };

  const formatDate = (date: string | Date) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  };

  useEffect(() => {
    if (data) {
      const populatedData: AddItemFormData = {
        item_name: data.item_name || '',
        serial_number: data.serial_number || '',
        hsn_code:
          data.hsn_code !== null && data.hsn_code !== undefined ? Number(data.hsn_code) : undefined,
        warehouse_id: data.warehouse_id?.toString() || '',
        category_id: data.category?.id || 0,
        sport_type: data.sport_type || '',
        item_label: data.item_label || '',
        item_type: data.item_type || '',
        condition: capitalizeCondition(data.condition || '') || '',
        purchase_date: data.purchase_date || '',
        product_value: data.product_value || 0,
        upload_invoice: data.upload_invoice || '',
        upload_product_description_sheet_url: data.upload_product_description_sheet_url || '',
        item_description: data.item_description || '',
        product_specification: data.product_specification || '',
        product_id: data.product_id || '',
        item_sub_image: data.images || [],
        sub_category_id: data.category.subcategories[0].id || 0,
      };

      setFormData(populatedData);
      setInitialFormData(populatedData);

      setCategoryData({
        sport_name: data.sport_type || '',
        item_label: data.item_label || '',
        consumable_type: data.item_type || '',
      });
    }
  }, [data]);

  const validateField = <T extends keyof AddItemFormData>(
    field: T,
    value: AddItemFormData[T]
  ): string | null => {
    const schema = z.object({ [field]: addItemFormSchema.shape[field] });
    const result = schema.safeParse({ [field]: value });
    return result.success ? null : (result.error.errors[0]?.message ?? null);
  };

  // Memoize input change handler
  const handleInputChange = useCallback(
    <T extends keyof AddItemFormData>(field: T, value: AddItemFormData[T]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      const error = validateField(field, value);
      setFormErrors((prev) => ({ ...prev, [field]: error }));
    },
    []
  );

  const handleUpdate = async () => {
    if (!initialFormData || !data?.id) return;

    const normalizedFormData = {
      ...formData,
      hsn_code: Number(formData.hsn_code),
      product_value: Number(formData.product_value),
    };

    const normalizedInitial = {
      ...initialFormData,
      hsn_code: Number(initialFormData.hsn_code),
      product_value: Number(initialFormData.product_value),
    };

    const hasImageChanged = formData.item_sub_image.some((img, i) => {
      return img !== initialFormData.item_sub_image[i];
    });

    if (
      isEqual(
        { ...normalizedFormData, item_sub_image: undefined },
        { ...normalizedInitial, item_sub_image: undefined }
      ) &&
      !hasImageChanged
    ) {
      setShowError(true);
      setErrorMessage('No changes detected.');
      return;
    }

    if (!formData.item_sub_image[0]) {
      setShowError(true);
      setErrorMessage('Please ensure all required fields are filled before proceeding.');
      return;
    }

    try {
      const updatedForm = new FormData();
      const deletedIndexes: number[] = [];

      formData.item_sub_image.forEach((img, index) => {
        const initialImg = initialFormData.item_sub_image[index];
        const apiIndex = index + 1;

        if (typeof window !== 'undefined' && img instanceof File && img !== initialImg) {
          updatedForm.append('image_index', String(apiIndex));
          updatedForm.append('item_sub_image', img);
        } else if (img === null && initialImg) {
          deletedIndexes.push(apiIndex);
        }
      });

      deletedIndexes.forEach((apiIndex) => {
        updatedForm.append('delete_image_index[]', String(apiIndex));
      });

      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'item_sub_image') return;
        if (typeof window !== 'undefined' && value instanceof File) {
          updatedForm.append(key, value);
        } else if (value !== null && value !== undefined) {
          updatedForm.append(key, String(value));
        }
      });

      const result = await dispatch(updateItem({ id: data.id, formData: updatedForm }));

      if (updateItem.fulfilled.match(result)) {
        setShowSuccess(true);
        if (editSubCategoryId) {
          await dispatch(getProductDetailsSlice(editSubCategoryId));
        }
      } else {
        throw new Error('Please ensure all required fields are filled before proceeding.');
      }
    } catch (error) {
      setShowError(true);
      const apiMessage = (error as { message?: string })?.message || 'Failed to update item';
      setErrorMessage(apiMessage);
    }
  };

  const [categoryData, setCategoryData] = useState({
    sport_name: '',
    item_label: '',
    consumable_type: '',
  });

  // Memoize category change handler
  const handleCategoryChange = useCallback(
    (mainId: number | null, subId: number | null) => {
      const selectedMain = category.find((cat) => cat.id === mainId);
      const selectedSub = selectedMain?.subcategories.find((sub) => sub.id === subId);
      const sport_name = selectedSub?.sport_name ?? 'N/A';
      const item_label = selectedSub?.item_label?.replace(/-/g, ' ') ?? '';
      const consumable_type = selectedSub?.consumable_type ?? '';
      if (
        categoryData.sport_name !== sport_name ||
        categoryData.item_label !== item_label ||
        categoryData.consumable_type !== consumable_type ||
        formData.category_id !== (mainId ?? 0) ||
        formData.sub_category_id !== (subId ?? 0)
      ) {
        setCategoryData({ sport_name, item_label, consumable_type });
        setFormData((prev) => ({
          ...prev,
          category_id: mainId ?? 0, // Correct: main category ID
          sport_type: sport_name,
          item_label: item_label,
          item_type: consumable_type,
          sub_category_id: subId ?? 0, // Correct: sub category ID
          product_id: '',
        }));
      }
    },
    [category, categoryData, formData.category_id, formData.sub_category_id]
  );

  const handleGenerateCode = async () => {
    if (formData.category_id && formData.sub_category_id && !formData.product_id) {
      try {
        const resultAction = await dispatch(
          fetchBarcode({
            category_id: formData.category_id,
            sub_category_id: formData.sub_category_id,
          })
        );

        if (fetchBarcode.fulfilled.match(resultAction)) {
          const barcode = 'INV' + resultAction.payload?.barcode;
          if (barcode) {
            handleInputChange('product_id', barcode);
          }
        }
      } catch (err) {
        console.error('Failed to generate barcode:', err);
      }
    }
  };

  useEffect(() => {
    if (!warehouseFetched && !warehouseLoading) dispatch(getWarehouse());
    if (!categoryFetched && !categoryLoading) dispatch(getCategory());
  }, [warehouseFetched, warehouseLoading, categoryFetched, categoryLoading, dispatch]);

  return (
    <>
      {showSuccess && (
        <NotificationModal
          show={showSuccess}
          title="Success"
          type="success"
          message="Item updated successfully"
          onClose={() => {
            setShowSuccess(false);
            if (onSuccess) {
              onSuccess();
            } else {
              router.back();
            }
          }}
        />
      )}
      {showError && (
        <NotificationModal
          show={true}
          title="OOPS!"
          type="wrong"
          message={errorMessage}
          onClose={() => {
            setShowError(false);
            setErrorMessage('');
          }}
        />
      )}
      <Typography variant="xl" className="my-3">
        Edit Item
      </Typography>
      <Row className="grid items-start grid-cols-1 gap-3 mt-2 space-y-2 lg:flex">
        <CardWrapper className="w-full">
          <Typography variant="base">Item Details</Typography>
          <Row className="grid grid-cols-1 gap-4 my-4 lg:grid-cols-2">
            <Input
              id="item_name"
              label="Item Name"
              value={formData.item_name}
              onChange={(e) => handleInputChange('item_name', e.target.value)}
              error={formErrors.item_name}
              required
            />
            <Input
              id="serial_number"
              placeholder="Enter Serial Number"
              label="Serial Number"
              value={formData.serial_number}
              error={formErrors.serial_number}
              onChange={(e) => handleInputChange('serial_number', e.target.value)}
              className={`uppercase placeholder:normal-case ${formErrors.item_name && 'lg:mb-5'}`}
            />
            <Input
              id="hsn_code"
              label="HSN Code"
              placeholder="Enter HSN Code"
              type="text"
              // value={formData.hsn_code !== undefined ? formData.hsn_code.toString() : ''}
              value={
                formData.hsn_code !== null && formData.hsn_code !== undefined
                  ? formData.hsn_code.toString()
                  : ''
              }
              onChange={(e) => {
                const val = e.target.value;
                // Allow only digits AND max 8 characters
                if (/^\d{0,8}$/.test(val)) {
                  handleInputChange('hsn_code', val === '' ? undefined : Number(val));
                }
              }}
              error={formErrors.hsn_code}
              className={`${formErrors.warehouse_id ? 'lg:mb-5' : ''}`}
            />

            <Dropdown
              id="warehouse_id"
              label="Warehouse"
              placeholder="Select Warehouse"
              onChange={(val) => handleInputChange('warehouse_id', val)}
              options={warehouses.map((wh) => ({
                label: wh.code,
                value: wh.id.toString(),
              }))}
              value={formData.warehouse_id}
              error={formErrors.warehouse_id}
              className={`${formErrors.hsn_code && 'lg:mb-5'}`}
              required
            />
          </Row>
          <Row>
            <CategorySelect
              key={`${formData.category_id}-${formData.sub_category_id}`}
              label="Category"
              value={category}
              onChange={handleCategoryChange}
              required
              error={formData.sport_type ? '' : formErrors.category_id}
              placeholder="Select Category"
              selectedMainCategoryId={formData.category_id}
              selectedSubCategoryId={formData.sub_category_id}
            />
          </Row>
          <Row className="grid grid-cols-1 gap-4 my-4 lg:grid-cols-2">
            <Input
              id="sport_type"
              label="Sport"
              placeholder="Select Sport"
              value={formData.sport_type}
              onChange={(e) => handleInputChange('sport_type', e.target.value)}
              error={formData.sport_type ? '' : formErrors.sport_type}
              disabled
              required
            />
            <Input
              id="item_label"
              label="Item Label"
              placeholder="Select Label"
              value={formData.item_label}
              onChange={(e) => handleInputChange('item_label', e.target.value)}
              error={formData.item_label ? '' : formErrors.item_label}
              disabled
              required
            />
            <Input
              id="item_type"
              label="Item Type"
              placeholder="Select Type"
              value={formData.item_type}
              onChange={(e) => handleInputChange('item_type', e.target.value)}
              error={formData.item_type ? '' : formErrors.item_type}
              disabled
              required
            />
            <Dropdown
              id="condition"
              label="Condition"
              value={formData.condition}
              onChange={(val) => handleInputChange('condition', val)}
              options={[
                { label: 'New', value: 'New' },
                { label: 'Used', value: 'Used' },
                { label: 'Damaged', value: 'Damaged' },
              ]}
              error={formErrors.condition}
              required
            />
            <Input
              type="date"
              id="purchase_date"
              label="Purchase Date"
              value={formatDate(formData.purchase_date ?? '')}
              onChange={(e) => handleInputChange('purchase_date', e.target.value)}
              error={formErrors.purchase_date}
            />
            <Input
              id="product_value"
              label="Product Value (₹)"
              placeholder="Enter Amount "
              type="text"
              value={formData.product_value ? formData.product_value.toString() : ''}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d{0,8}$/.test(val)) {
                  handleInputChange('product_value', val === '' ? 0 : Number(val));
                }
              }}
              error={formErrors.product_value}
              className={`${formErrors.purchase_date && 'lg:mb-5'}`}
            />
          </Row>
          <Row className="grid grid-cols-1 gap-8 pb-4 lg:grid-cols-2">
            <FileUploadField
              onFileChange={(file) => handleInputChange('upload_invoice', file)}
              label="Upload Invoice"
              accept="application/pdf"
              chooseFileText="Browse File"
              helperText="Upload invoice (PDF, max 2MB)"
              maxFileSizeMB={2}
              value={
                typeof formData.upload_invoice === 'string' &&
                formData.upload_invoice !== 'null' &&
                formData.upload_invoice !== '/null' &&
                formData.upload_invoice.trim() !== ''
                  ? buildImageUrl(formData.upload_invoice)
                  : undefined
              }
            />
            <FileUploadField
              onFileChange={(file) =>
                handleInputChange('upload_product_description_sheet_url', file)
              }
              label="Upload Product Description Sheet"
              accept="application/pdf,image/*"
              chooseFileText="Browse File"
              helperText="Upload Product Specific (PDF or Image, max 2MB)"
              maxFileSizeMB={2}
              value={
                typeof formData.upload_product_description_sheet_url === 'string' &&
                formData.upload_product_description_sheet_url !== 'null' &&
                formData.upload_product_description_sheet_url !== '/null' &&
                formData.upload_product_description_sheet_url.trim() !== ''
                  ? buildImageUrl(formData.upload_product_description_sheet_url)
                  : undefined
              }
            />
          </Row>

          <Column className="space-y-4">
            <TextArea
              id="product_specification"
              label="Product Specification"
              value={formData.product_specification}
              onChange={(e) => handleInputChange('product_specification', e.target.value)}
              error={formErrors.product_specification}
              placeholder="Update Product specification like size, weight dimension etc here.."
            />

            <TextArea
              id="item_description"
              label="Item Description"
              value={formData.item_description}
              onChange={(e) => handleInputChange('item_description', e.target.value)}
              error={formErrors.item_description}
              placeholder="Write description here.."
              required
            />
          </Column>

          <Row className="items-center justify-between pt-6 pb-2">
            <Typography>Item Barcode & ID</Typography>
            <Tooltip
              content={`${formData.category_id ? '' : 'Please select category to generate barcode'}`}
              className="mt-2"
            >
              <Button
                variant="secondary"
                text={loading ? 'Generating...' : 'Generate'}
                className={`bg-white border-0 underline ${
                  formData.product_id || !formData.category_id
                    ? 'text-silver cursor-not-allowed'
                    : ''
                }`}
                type="button"
                disabled={!!formData.product_id || loading}
                onClick={handleGenerateCode}
              />
            </Tooltip>
          </Row>

          <Column>
            <Typography className="mb-2">
              Barcode <span className="text-alert">*</span>
            </Typography>
            {formData.product_id ? (
              <Column className="flex-row justify-center w-full pl-1 border rounded-lg border-silver">
                <Barcode
                  value={formData.product_id}
                  width={3}
                  height={60}
                  fontSize={12}
                  displayValue
                />
              </Column>
            ) : (
              <span className="h-24 border rounded-lg border-silver" />
            )}
            <Row className="mt-2">
              <Input
                id="product_id"
                label="Product ID"
                value={formData.product_id.toString()}
                onChange={(e) => handleInputChange('product_id', e.target.value)}
                error={formErrors.product_id}
                required
                disabled
              />
            </Row>
          </Column>

          <Row className="items-end justify-end gap-2 pt-5">
            <Button
              text="Cancel"
              variant="ghost"
              className="px-6"
              type="button"
              onClick={() => router.back()}
            />
            <Button
              text="Update"
              variant="primary"
              className="px-6"
              type="button"
              onClick={handleUpdate}
            />
          </Row>
        </CardWrapper>

        <CardWrapper className="sticky top-0 h-fit hidden lg:block">
          <Typography variant="base">
            Item Image
            <span className="text-alert ml-0.5">*</span>
          </Typography>
          <ImageUpload
            key={formData.product_id}
            maxSizeMB={5}
            mainImageUrl={
              typeof formData?.item_sub_image[0]?.item_sub_image === 'string'
                ? formData.item_sub_image[0]?.item_sub_image
                : undefined
            }
            subImageUrls={formData?.item_sub_image
              .slice(1)
              .map((img) => (typeof img?.item_sub_image === 'string' ? img.item_sub_image : null))}
            onMainImageChange={(file) =>
              setFormData((prev) => ({
                ...prev,
                item_sub_image: [file, ...prev.item_sub_image.slice(1)],
              }))
            }
            onSubImagesChange={(files) =>
              setFormData((prev) => {
                const updated = [...prev.item_sub_image];
                files.forEach((file, index) => {
                  updated[index + 1] = file;
                });
                return { ...prev, item_sub_image: updated };
              })
            }
          />

          {!(
            formData.item_sub_image?.length === 5 &&
            formData.item_sub_image.every((img) =>
              typeof window !== 'undefined'
                ? img instanceof File
                : typeof img === 'object' && img !== null
            )
          ) && (
            <p id="add-item-image-error" className="mt-2 text-xs text-alert">
              {formErrors.item_sub_image}
            </p>
          )}
        </CardWrapper>
      </Row>
    </>
  );
};
