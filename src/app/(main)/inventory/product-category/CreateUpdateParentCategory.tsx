'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { FileUploadField, Input, Modal, NotificationModal, Toggle } from '@/components';
import {
  AddParentCategoryFormFields,
  addParentCategoryFormSchema,
} from '@/schemas/addParentCategory.schema';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createParentCategorySlice } from '@/store/slices/createParentCategorySlice';
import { getCategory } from '@/store/slices/getCategorySlice';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { updateParentCategorySlice } from '@/store/slices/updateParentCategorySlice';
import { getCategoryRequest } from '@/store/slices/getCategoryRequestSlice';

type Mode = 'add' | 'edit';

type CreateUpdateParentCategoryProps = {
  mode: Mode;
  visible: boolean;
  initialValues?: Partial<AddParentCategoryFormFields>;
  onClose: () => void;
  onSubmit: (values: AddParentCategoryFormFields) => void;
};

const getInitialFormValues = (): AddParentCategoryFormFields => ({
  id: 0,
  category_name: '',
  upload_image: '',
  is_status: 'Active',
});

const CreateUpdateParentCategory: React.FC<CreateUpdateParentCategoryProps> = ({
  visible,
  mode,
  initialValues,
  onClose,
  onSubmit,
}) => {
  const dispatch = useAppDispatch();
  const [formValues, setFormValues] = useState<AddParentCategoryFormFields>(getInitialFormValues());
  const [errors, setErrors] = useState<Partial<Record<keyof AddParentCategoryFormFields, string>>>(
    {}
  );
  const [statusChecked, setStatusChecked] = useState(formValues.is_status === 'Active');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { user } = useAppSelector((state) => state.profile);

  // Validation for a single field
  const validateField = (
    field: keyof AddParentCategoryFormFields,
    value: AddParentCategoryFormFields[keyof AddParentCategoryFormFields]
  ) => {
    const result = addParentCategoryFormSchema.safeParse({
      ...formValues,
      [field]: value,
    });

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

  useEffect(() => {
    setStatusChecked(formValues.is_status === 'Active');
  }, [formValues.is_status]);

  // Full form submission
  const handleSubmit = async () => {
    const result = addParentCategoryFormSchema.safeParse(formValues);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof AddParentCategoryFormFields, string>> = {};
      result.error.errors.forEach((err) => {
        const path = err.path[0] as keyof AddParentCategoryFormFields;
        fieldErrors[path] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const formData = new FormData();
    formData.append('category_name', result.data.category_name);
    formData.append('is_status', statusChecked ? 'Active' : 'Inactive');
    if (typeof window !== 'undefined' && result.data.upload_image instanceof File) {
      formData.append('upload_image', result.data.upload_image, result.data.upload_image.name);
    }

    try {
      if (mode === 'add') {
        await dispatch(createParentCategorySlice(formData)).unwrap();
        fetchCategories();
        if (user?.category_id === 1) {
          dispatch(getCategoryRequest({ page: 1, size: 10 }));
        }
      } else if (mode === 'edit') {
        await dispatch(updateParentCategorySlice({ id: formValues?.id, formData })).unwrap();
        await dispatch(getCategoryRequest({ page: 1, size: 10 }));
        fetchCategories();
      } else {
        throw new Error('Invalid mode or missing ID for edit');
      }

      onSubmit(result.data);
      setFormValues(getInitialFormValues());
      setErrors({});
      onClose();
      dispatch(getCategory({ page: 1, size: 10 }));
    } catch (err) {
      const error = err as {
        message?: string;
        error?: string;
        response?: { data?: { error?: string } };
      };

      const apiMessage =
        error?.response?.data?.error ||
        error?.error ||
        error?.message ||
        'Something went wrong while edit.';
      setErrorMessage(apiMessage);
      setShowErrorModal(true);
    }
  };

  useEffect(() => {
    if (!visible) return;

    if (mode === 'edit' && initialValues) {
      setFormValues({
        ...getInitialFormValues(),
        ...initialValues,
      });
      setStatusChecked(initialValues.is_status === 'Active');
    }

    if (mode === 'add') {
      setFormValues(getInitialFormValues());
      setStatusChecked(true); // Force to Active
    }
  }, [visible, mode, initialValues]);

  return (
    <>
      <Modal
        title={`${mode === 'add' ? 'Add' : 'Edit'} Parent Category`}
        acceptText={mode === 'add' ? 'Add' : 'Update'}
        onDecline={onClose}
        onAccept={handleSubmit}
      >
        <form className="space-y-4 px-0.5">
          <Input
            id="category_name"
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
          <Toggle
            id="is_status"
            label="Parent Category Status"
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
          show
          title="Failed to edit"
          type="wrong"
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
        />
      )}
    </>
  );
};

export default CreateUpdateParentCategory;
