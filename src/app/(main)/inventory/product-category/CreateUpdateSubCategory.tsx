'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Dropdown,
  FileUploadField,
  Input,
  Modal,
  NotificationModal,
  Radio,
  Toggle,
} from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { CreateSubCategoryPayload } from '@/services/categoryService';
import { createChildCategorySlice } from '@/store/slices/createChildCategorySlice';
import {
  AddChildCategoryFormFields,
  addChildCategoryFormSchema,
} from '@/schemas/addChildCategory.schema';
import { updateChildCategorySlice } from '@/store/slices/updateChildCategorySlice';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { getCategory } from '@/store/slices/getCategorySlice';
import { getCategoryRequest } from '@/store/slices/getCategoryRequestSlice';

type Mode = 'add' | 'edit';

type CreateUpdateSubCategoryProps = {
  mode: Mode;
  visible: boolean;
  onClose: () => void;
  initialValues?: Partial<AddChildCategoryFormFields>;
  onSubmit: (values: AddChildCategoryFormFields) => void;
};

const getInitialFormValues = (): AddChildCategoryFormFields => ({
  category_name: '',
  consumable_type: 'Non-Consumable',
  item_label: 'Sport',
  is_status: 'Active',
  hsn_code: '',
  sport_id: '',
  sport_name: '',
  upload_image: '',
});

const CreateUpdateSubCategory: React.FC<CreateUpdateSubCategoryProps> = ({
  mode,
  visible,
  initialValues,
  onClose,
  onSubmit,
}) => {
  const dispatch = useAppDispatch();
  const [formValues, setFormValues] = useState<AddChildCategoryFormFields>(getInitialFormValues());
  const [errors, setErrors] = useState<Partial<Record<keyof AddChildCategoryFormFields, string>>>(
    {}
  );
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { data: sports } = useAppSelector((state) => state.sports);
  const [statusChecked, setStatusChecked] = useState(formValues.is_status === 'Active');

  const validateField = (
    field: keyof AddChildCategoryFormFields,
    value: AddChildCategoryFormFields[keyof AddChildCategoryFormFields]
  ) => {
    const partialObject = { ...formValues, [field]: value };
    const result = addChildCategoryFormSchema.safeParse(partialObject);

    if (result.success) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    } else {
      const fieldError = result.error.errors.find((err) => err.path[0] === field);
      setErrors((prev) => ({ ...prev, [field]: fieldError?.message }));
    }
  };

  const fetchCategories = useCallback(() => {
    dispatch(getCategory({ page: 1, size: 10 }));
  }, [dispatch]);

  const toptions = [
    { label: 'Consumable', value: 'Consumable' },
    { label: 'Non-Consumable', value: 'Non-Consumable' },
  ];

  const itemLabels = [
    { label: 'Sport', value: 'Sport' },
    { label: 'Non-Sport', value: 'Non-Sport' },
  ];

  const handleSubmit = async () => {
    const result = addChildCategoryFormSchema.safeParse(formValues);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof AddChildCategoryFormFields, string>> = {};
      result.error.errors.forEach((err) => {
        const path = err.path[0] as keyof AddChildCategoryFormFields;
        if (path) fieldErrors[path] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});

    const buildSubCategoryFormData = (payload: CreateSubCategoryPayload): FormData => {
      const formData = new FormData();
      // if (payload.id) formData.append('id', String(payload.id));
      formData.append('parent_id', String(payload.parent_id));
      formData.append('category_name', payload.category_name);
      formData.append('item_label', payload.item_label);
      if (payload.hsn_code) formData.append('hsn_code', payload.hsn_code);
      if (payload.item_label === 'Sport' && payload.sport_id) {
        formData.append('sport_id', payload.sport_id);
      }
      formData.append('consumable_type', payload.consumable_type);
      formData.append('is_status', payload.is_status);
      if (typeof window !== 'undefined' && payload.upload_image instanceof File) {
        formData.append('upload_image', payload.upload_image, payload.upload_image.name);
      } else {
        formData.append('upload_image', payload.upload_image);
      }
      return formData;
    };

    const enteredData: CreateSubCategoryPayload = {
      id: Number(result.data.id ?? 0),
      parent_id: Number(result.data.parent_id ?? 0),
      category_name: result.data.category_name ?? '',
      item_label: result.data.item_label ?? '',
      hsn_code: result.data.hsn_code ?? '',
      sport_id: result.data.item_label === 'Sport' ? (result.data.sport_id ?? '') : '',
      consumable_type: result.data.consumable_type ?? '',
      upload_image: result.data.upload_image,
      is_status: result.data.is_status ?? '',
    };

    const formData = buildSubCategoryFormData(enteredData);

    try {
      if (mode === 'add') {
        await dispatch(createChildCategorySlice(formData)).unwrap();
        await dispatch(getCategoryRequest({ page: 1, size: 10 }));
        onSubmit(result.data);
        fetchCategories();
        setFormValues(getInitialFormValues());
        setErrors({});
        onClose();
      } else if (mode === 'edit') {
        if (!formValues.id) {
          setErrorMessage('No sub-category ID found for update.');
          setShowErrorModal(true);
          return;
        }
        await dispatch(updateChildCategorySlice({ id: formValues.id, formData })).unwrap();
        await dispatch(getCategoryRequest({ page: 1, size: 10 }));
        onSubmit(result.data);
        fetchCategories();
        setErrors({});
        onClose();
        dispatch(getCategory({ page: 1, size: 10 }));
      } else {
        throw new Error('Invalid mode or missing ID for edit');
      }
    } catch (error) {
      const apiMessage =
        (error as { message?: string })?.message || 'Something went wrong while deleting';
      setErrorMessage(apiMessage);
      setShowErrorModal(true);
    }
  };

  useEffect(() => {
    if (initialValues) {
      setFormValues((prev) => ({
        ...getInitialFormValues(),
        ...prev,
        ...initialValues,
      }));

      if (initialValues.is_status) {
        setStatusChecked(initialValues.is_status === 'Active');
      }
    }
  }, [initialValues]);

  useEffect(() => {
    if (!visible) {
      setFormValues(getInitialFormValues());
      setStatusChecked(true);
      setErrors({});
    }
  }, [visible]);

  return (
    <>
      <Modal
        title={`${mode === 'add' ? 'Add' : 'Edit'} Sub Category`}
        acceptText={mode === 'add' ? 'Add' : 'Update'}
        onDecline={onClose}
        onAccept={handleSubmit}
      >
        <form className="space-y-4 px-0.5" onSubmit={(e) => e.preventDefault()}>
          <Input
            id="name"
            required
            label="Name"
            value={formValues.category_name}
            error={errors.category_name}
            onChange={(e) => {
              const val = e.target.value;
              setFormValues((prev) => ({ ...prev, category_name: val }));
              validateField('category_name', val);
            }}
          />

          <FileUploadField
            required
            label="Upload Image"
            helperText="JPEG, PNG & JPG formats, up to 500KB"
            chooseFileText="Browse File"
            accept="image/png, image/jpeg, image/jpg"
            value={
              typeof formValues.upload_image === 'string' && formValues.upload_image
                ? buildImageUrl(formValues.upload_image)
                : undefined
            }
            maxFileSizeKB={500}
            onFileChange={(file) => {
              const value = file ?? '';
              setFormValues((prev) => ({ ...prev, upload_image: value }));
              validateField('upload_image', value);
            }}
            validationError={errors.upload_image}
          />

          <Input
            id="hsn_code"
            label="HSN Code"
            value={formValues.hsn_code}
            error={errors.hsn_code}
            onChange={(e) => {
              const value = e.target.value;
              if (/^\d*$/.test(value) && value.length <= 8) {
                setFormValues({ ...formValues, hsn_code: value });
                validateField('hsn_code', value);
              }
            }}
          />
          <Radio
            placeholder="Type"
            name="Type"
            required
            options={toptions}
            value={formValues.consumable_type}
            onChange={(val) => {
              const typedVal = val as 'Consumable' | 'Non-Consumable';
              setFormValues((prev) => ({
                ...prev,
                consumable_type: typedVal,
              }));
              validateField('consumable_type', typedVal);
            }}
            direction="row"
            size="medium"
          />
          <Radio
            placeholder="Item Label"
            name="Item Label"
            required
            options={itemLabels}
            value={formValues.item_label}
            onChange={(val) => {
              const typedVal = val as 'Sport' | 'Non-Sport';
              setFormValues((prev) => ({
                ...prev,
                item_label: typedVal,
                sport_id: typedVal === 'Sport' ? prev.sport_id : '-',
              }));
              validateField('item_label', typedVal);
            }}
            direction="row"
            size="medium"
            error={errors.item_label}
          />
          {formValues.item_label === 'Sport' && sports.length > 0 && (
            <Dropdown
              id="sport_id"
              className="w-full"
              required
              label="Sport"
              value={formValues.sport_id || ''}
              onChange={(val) => {
                setFormValues((prev) => ({
                  ...prev,
                  sport_id: val,
                  itemLabels: val === 'Non-sport' ? ' - ' : prev.sport_id,
                }));
                validateField('sport_id', val);
              }}
              options={sports.map((sport) => ({
                label: sport.name,
                value: String(sport.id),
              }))}
              error={errors.sport_id}
            />
          )}
          <Toggle
            id="is_status"
            label="Sub Category Status"
            isChecked={statusChecked}
            setIsChecked={(checked) => {
              setStatusChecked(checked);
              setFormValues((prev) => ({
                ...prev,
                is_status: checked ? 'Active' : 'Inactive',
              }));
            }}
            validationError={errors.is_status}
            disabled={mode === 'add'}
          />
        </form>
      </Modal>
      {showErrorModal && (
        <NotificationModal
          show={true}
          title="Failed to Edit"
          type="wrong"
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
        />
      )}
    </>
  );
};

export default CreateUpdateSubCategory;
