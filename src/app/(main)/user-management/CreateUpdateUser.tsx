'use client';
import React, { useEffect, useState } from 'react';
import { Modal, Dropdown, Input, MultiSelect } from '@/components';
import { userFormSchema, UserFormFields } from '@/schemas/createUser.schema';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createUser } from '@/store/slices/createUserSlice';
import { UserInput } from '@/types/user';
import NotificationModal from '@/components/molecules/NotificationModal';
import { updateUser } from '@/store/slices/updateUserSlice';
import { getWarehouse } from '@/store/slices/getWarehouseSlice';
import { getRequestUsers } from '@/store/slices/getUserRequestUserSlice';

type UserType = 'DSO' | 'Inventory Manager';
type Mode = 'add' | 'edit';

type CreateUpdateUserProps = {
  type: UserType;
  mode: Mode;
  visible: boolean;
  initialValues?: Partial<UserFormFields>;
  onClose: () => void;
  onSubmit: (values: UserFormFields) => void;
};

const getInitialFormValues = (type: UserType): UserFormFields => ({
  id: 0,
  name: '',
  email: '',
  password: '',
  phone: '',
  district_id: '',
  assigned_warehouse_ids: [],
  category_id: type === 'DSO' ? 1 : 2,
  state_id: 3,
});

const CreateUpdateUser: React.FC<CreateUpdateUserProps> = ({
  type,
  mode,
  visible,
  initialValues,
  onClose,
  onSubmit,
}) => {
  const dispatch = useAppDispatch();
  const { districts } = useAppSelector((state) => state.districts);
  const { warehouses } = useAppSelector((state) => state.warehouse);
  const isInventoryManager = type === 'Inventory Manager';
  const [formValues, setFormValues] = useState<UserFormFields>(getInitialFormValues(type));
  const [errors, setErrors] = useState<Partial<Record<keyof UserFormFields, string>>>({});
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { user } = useAppSelector((state) => state.profile);
  const { requestUserlimit, requestUserpage } = useAppSelector((state) => state.requestUsers);
  const [loading, setLoading] = useState(false);

  // Validate individual field on change
  const validateField = (
    field: keyof UserFormFields,
    value: UserFormFields[keyof UserFormFields]
  ) => {
    if (field === 'district_id' && user?.user_level !== 2) return;
    const partialObject = { ...formValues, [field]: value };
    const result = userFormSchema.safeParse(partialObject);

    if (result.success) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    } else {
      const fieldError = result.error.errors.find((err) => err.path[0] === field);
      setErrors((prev) => ({ ...prev, [field]: fieldError?.message }));
    }
  };

  useEffect(() => {
    if (initialValues) {
      setFormValues((prev) => ({
        ...getInitialFormValues(type),
        ...prev,
        ...initialValues,
      }));
    }
  }, [initialValues, type]);

  useEffect(() => {
    if (!visible) {
      setFormValues(getInitialFormValues(type));
      setErrors({});
    }
  }, [visible, type]);

  useEffect(() => {
    if (mode === 'edit' && isInventoryManager && user?.user_level === 2 && formValues.district_id) {
      dispatch(getWarehouse({ district_id: Number(formValues.district_id) }));
    }
  }, [mode, isInventoryManager, user?.user_level, formValues.district_id, dispatch]);

  const handleSubmit = () => {
    const validationInput: UserFormFields = {
      ...formValues,
      category_id: formValues.category_id ?? (type === 'DSO' ? 1 : 2),
      district_id: user?.user_level === 2 ? formValues.district_id : '1',
    };

    const result = userFormSchema.safeParse(validationInput);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof UserFormFields, string>> = {};
      for (const err of result.error.errors) {
        const path = err.path[0] as keyof UserFormFields;
        if (path === 'district_id' && user?.user_level !== 2) continue;
        fieldErrors[path] = err.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    const mappedUser: UserInput = {
      name: result.data.name,
      email: result.data.email,
      password: result.data.password,
      phone: result.data.phone,
      category_id: result.data.category_id ?? (type === 'DSO' ? 1 : 2),
      assigned_warehouse_ids: result.data.assigned_warehouse_ids?.map(Number),
      state_id: 3,
      ...(user?.user_level === 2 && {
        district_id: parseInt(result.data.district_id, 10),
      }),
    };

    if (mode === 'add') {
      dispatch(createUser(mappedUser))
        .unwrap()
        .then(() => {
          onSubmit(result.data);
          setFormValues(getInitialFormValues(type));
          setErrors({});
          onClose();
          if (user?.category_id === 1) {
            dispatch(getRequestUsers({ page: 1, limit: 10 }));
          }
        })
        .catch((err) => {
          const apiMessage =
            err?.response?.data?.message ||
            err?.message ||
            'Something went wrong. Please try again.';
          setErrorMessage(apiMessage);
          setShowErrorModal(true);
        })
        .finally(() => setLoading(false));
    } else if (mode === 'edit' && initialValues?.id) {
      const diff: Partial<UserInput> = {};
      Object.entries(mappedUser).forEach(([key, value]) => {
        if (key === 'category_id') return;
        const initialVal = initialValues?.[key as keyof typeof mappedUser];
        if (
          Array.isArray(value)
            ? JSON.stringify(value) !== JSON.stringify(initialVal)
            : value !== initialVal
        ) {
          diff[key as keyof UserInput] = value;
        }
      });

      dispatch(updateUser({ userId: initialValues.id, data: diff }))
        .unwrap()
        .then(() => {
          onSubmit(result.data);
          if (user?.category_id === 1) {
            dispatch(getRequestUsers({ page: requestUserpage, limit: requestUserlimit }));
          }
        })
        .catch((err) => {
          const apiMessage =
            err?.response?.data?.message || err?.message || 'Failed to update user';
          setErrorMessage(apiMessage);
          setShowErrorModal(true);
        })
        .finally(() => setLoading(false));
    }
  };

  if (!visible) return null;

  return (
    <>
      <Modal
        title={`${mode === 'add' ? 'Create' : 'Edit'} ${type}`}
        acceptText={
          loading
            ? mode === 'add'
              ? 'Creating...'
              : 'Updating...'
            : mode === 'add'
              ? 'Create'
              : 'Update'
        }
        onAccept={handleSubmit}
        onDecline={onClose}
        acceptDisabled={loading}
      >
        <form className="space-y-4 px-0.5" onSubmit={(e) => e.preventDefault()}>
          {user?.user_level === 2 && (
            <Dropdown
              required
              id={`${type}-district`}
              label="District"
              placeholder="Select District"
              options={districts?.map((district) => ({
                label: district.name,
                value: district.id.toString(),
              }))}
              value={formValues.district_id}
              onChange={(val) => {
                setFormValues((prev) => ({ ...prev, district_id: val }));
                validateField('district_id', val);
                if (val) {
                  dispatch(getWarehouse({ district_id: Number(val) }));
                }
              }}
              error={errors.district_id}
            />
          )}

          <Input
            id={`${type}-name`}
            placeholder="Enter Name"
            required
            label="Name"
            value={formValues.name}
            onChange={(e) => {
              const val = e.target.value;
              setFormValues((prev) => ({ ...prev, name: val }));
              validateField('name', val);
            }}
            error={errors.name}
          />

          <Input
            id={`${type}-contact`}
            placeholder="Enter Contact no."
            required
            label="Contact No."
            value={formValues.phone}
            onChange={(e) => {
              const val = e.target.value;
              setFormValues((prev) => ({ ...prev, phone: val }));
              validateField('phone', val);
            }}
            error={errors.phone}
          />

          <Input
            id={`${type}-email`}
            placeholder="Enter email id"
            required
            label="Email ID"
            value={formValues.email}
            onChange={(e) => {
              const val = e.target.value;
              setFormValues((prev) => ({ ...prev, email: val }));
              validateField('email', val);
            }}
            error={errors.email}
          />

          <Input
            id={`${type}-password`}
            type="password"
            placeholder="Enter password"
            required
            label="Password"
            value={formValues.password}
            onChange={(e) => {
              const val = e.target.value;
              setFormValues((prev) => ({ ...prev, password: val }));
              validateField('password', val);
            }}
            error={errors.password}
          />
          {isInventoryManager && (
            <MultiSelect
              id={`${type}-warehouse`}
              label="Assign Warehouse"
              placeholder={
                !formValues.district_id
                  ? 'Please select a district first'
                  : warehouses?.length > 0
                    ? 'Select Warehouse'
                    : 'No warehouse found for selected district'
              }
              options={warehouses?.map((warehouse) => ({
                label: warehouse.code,
                value: warehouse.id.toString(),
              }))}
              value={formValues.assigned_warehouse_ids ?? []}
              onChange={(val) => {
                setFormValues((prev) => ({ ...prev, assigned_warehouse_ids: val }));
                validateField('assigned_warehouse_ids', val);
              }}
              error={errors.assigned_warehouse_ids}
              disabled={
                (!formValues.district_id && user?.user_level === 2) || warehouses?.length === 0
              }
            />
          )}
        </form>
      </Modal>

      {showErrorModal && (
        <NotificationModal
          show={true}
          title="OOPS!"
          type="wrong"
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
        />
      )}
    </>
  );
};

export default CreateUpdateUser;
