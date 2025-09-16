'use client';
import React, { useEffect, useState } from 'react';
import { Modal, Dropdown, Input, Row, Button } from '@/components';
import Toggle from '@/components/atoms/Toggle';
import { warehouseFormSchema, warehouseFormSchemaFields } from '@/schemas/createWarehouse.schema';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getDistricts } from '@/store/slices/getDistrictSlice';
import { UserGetDataResponse } from '@/types/user';
import { fetchInventoryManager } from '@/services/inventoryManagerService';
import dynamic from 'next/dynamic';
import { getWarehouseRequest } from '@/store/slices/getWarehouseRequestSlice';
const Map = dynamic(() => import('@/components/organisms/Map'), {
  ssr: false,
  loading: () => null,
});

type Mode = 'add' | 'edit';

export type UserFormFields = {
  id: number;
  name: string;
  capacity: string;
  district_id: string;
  assigned_to_inventory_manager: number[];
  address: string;
  lat: number;
  long: number;
  is_status: boolean | string | undefined;
};

type UserFormModalProps = {
  mode: Mode;
  visible: boolean;
  initialValues?: Partial<warehouseFormSchemaFields>;
  onClose: () => void;
  onSubmit: (values: warehouseFormSchemaFields) => void;
  triggerRefresh: () => Promise<void>;
  addWarehouse?: (payload: warehouseFormSchemaFields) => Promise<void>;
  editWarehouse?: (payload: warehouseFormSchemaFields) => Promise<void>;
};
const getInitialFormValues = (): warehouseFormSchemaFields => ({
  id: 0,
  code: '',
  name: '',
  capacity: '',
  district_id: '',
  assigned_to_inventory_manager: [],
  address: '',
  lat: undefined as unknown as number,
  long: undefined as unknown as number,
  is_status: true,
});

const WarehouseFormModal: React.FC<UserFormModalProps> = ({
  mode,
  visible,
  initialValues,
  onClose,
  addWarehouse,
  editWarehouse,
  // onSubmit,
}) => {
  const [formValues, setFormValues] = useState<warehouseFormSchemaFields>(getInitialFormValues);
  const [errors, setErrors] = useState<Partial<Record<keyof warehouseFormSchemaFields, string>>>(
    {}
  );
  const [inventoryManagerList, setInventoryManagerList] = useState<UserGetDataResponse[]>([]);
  const [isChecked, setIsChecked] = useState<boolean>(!!formValues?.is_status);
  const [isMapOpen, setIsMapOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dispatch = useAppDispatch();
  const { districts } = useAppSelector((state) => state.districts);
  const { user } = useAppSelector((state) => state.profile);
  const { filters } = useAppSelector((state) => state.warehouseRequest);
  const validateField = (
    field: keyof warehouseFormSchemaFields,
    value: warehouseFormSchemaFields[keyof warehouseFormSchemaFields]
  ) => {
    const partialObject = { ...formValues, [field]: value };
    const result = warehouseFormSchema.safeParse(partialObject);
    if (field === 'district_id' && user?.user_level !== 2) return;
    if (result.success) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    } else {
      const fieldError = result.error.errors.find((err) => err.path[0] === field);
      setErrors((prev) => ({ ...prev, [field]: fieldError?.message }));
    }
  };

  const handleLocation = () => {
    if (mode == 'add') {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setFormValues((prev) => ({ ...prev, lat: latitude, long: longitude }));
            setIsMapOpen(true);
          },
          (error) => {
            switch (error.code) {
              case error.PERMISSION_DENIED:
                alert(
                  'Location permission denied. Please enable location services in your browser or system settings.'
                );
                setFormValues((prev) => ({ ...prev, lat: 30.31, long: 78.06 }));
                break;
              case error.POSITION_UNAVAILABLE:
                alert('Location information is unavailable.');
                break;
              case error.TIMEOUT:
                alert('Location request timed out.');
                break;
              default:
                alert('An unknown error occurred while fetching location.');
                break;
            }
            console.error('Geolocation error:', error);
            setIsMapOpen(true);
          }
        );
      } else {
        alert('Geolocation is not supported by this browser.');
        setIsMapOpen(true);
      }
    } else {
      setIsMapOpen(true);
    }
  };

  const handleSubmit = async () => {
    try {
      if (isSubmitting) return;
      setIsSubmitting(true);
      const validationInput = { ...formValues };
      if (user?.user_level !== 2) {
        delete validationInput.district_id;
      }
      const schemaToUse =
        user?.user_level === 2
          ? warehouseFormSchema
          : warehouseFormSchema.partial({ district_id: true });

      const result = schemaToUse.safeParse(validationInput);

      if (!result.success) {
        const fieldErrors: Partial<Record<keyof warehouseFormSchemaFields, string>> = {};
        for (const err of result.error.errors) {
          const path = err.path[0] as keyof warehouseFormSchemaFields;
          if (path === 'district_id' && user?.user_level !== 2) continue;
          fieldErrors[path] = err.message;
        }
        setErrors(fieldErrors);
        setIsSubmitting(false);
        return;
      }
      const updatedFormValues = { ...formValues };

      //  Remove lat and long if they are null/undefined
      if (updatedFormValues.lat == null) {
        delete updatedFormValues.lat;
      }
      if (updatedFormValues.long == null) {
        delete updatedFormValues.long;
      }
      if (updatedFormValues.capacity === '') {
        delete updatedFormValues.capacity;
      }
      if (user?.user_level != 2) {
        delete updatedFormValues.district_id;
      }
      if (mode === 'add') {
        delete updatedFormValues.id;
        delete updatedFormValues.code;
        await addWarehouse?.(updatedFormValues);
        await dispatch(getWarehouseRequest(filters));
      } else {
        delete updatedFormValues.code;
        if (updatedFormValues.capacity === '') {
          updatedFormValues.capacity = null;
        }
        await editWarehouse?.(updatedFormValues);
        await dispatch(getWarehouseRequest(filters));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    setFormValues((prev) => ({ ...prev, is_status: isChecked }));
  }, [isChecked]);

  useEffect(() => {
    if (visible && initialValues) {
      setFormValues((prev) => ({
        ...prev,
        ...initialValues,
        capacity: initialValues.capacity === null ? '' : initialValues.capacity,
        is_status: !!initialValues.is_status,
      }));
    }
  }, [visible, initialValues]);

  useEffect(() => {
    if (mode === 'add') {
      setIsChecked(true);
    } else if (initialValues) {
      setIsChecked(!!initialValues.is_status);
    }
  }, [mode, initialValues]);
  useEffect(() => {
    if (visible && mode === 'add') {
      setFormValues(getInitialFormValues());
      setErrors({});
      setIsChecked(true);
    }
  }, [visible, mode]);

  useEffect(() => {
    if (user?.user_level === 2) {
      dispatch(getDistricts());
    }
  }, [dispatch, user?.user_level]);

  useEffect(() => {
    if (user?.category_id === 1 || user?.user_level === 2) {
      const loadInventoryManagersByDistrict = async () => {
        const districtId = formValues.district_id || user.district_id;
        if (districtId) {
          try {
            const { data } = await fetchInventoryManager(user, String(districtId));

            if (Array.isArray(data.data)) {
              setInventoryManagerList(data.data);
            } else {
              setInventoryManagerList([]);
            }
          } catch (e) {
            console.error('Failed to fetch inventory managers:', e);
            setInventoryManagerList([]);
          }
        } else {
          setInventoryManagerList([]);
        }
      };

      loadInventoryManagersByDistrict();
    }
  }, [formValues.district_id, user, user?.category_id, user?.user_level]);

  return visible ? (
    <Modal
      title={`${mode === 'add' ? 'Add' : 'Edit'} Warehouse`}
      acceptText={
        isSubmitting
          ? mode === 'add'
            ? 'Adding...'
            : 'Updating...'
          : mode === 'add'
            ? 'Add'
            : 'Update'
      }
      onAccept={() => handleSubmit()}
      onDecline={onClose}
      acceptDisabled={isSubmitting}
    >
      <form className="space-y-4 px-0.5">
        {mode === 'edit' && (
          <Input
            id="warehouse-code"
            required
            label="Warehouse Code"
            value={formValues.code}
            disabled
          />
        )}
        <Input
          id="warehouse-name"
          placeholder="Enter Warehouse Name"
          required
          label="Warehouse Name"
          value={formValues.name}
          onChange={(e) => {
            const val = e.target.value;
            setFormValues((prev) => ({ ...prev, name: val }));
            validateField('name', val);
          }}
          // onChange={(e) => setFormValues({ ...formValues, name: e.target.value })}
          error={errors.name}
        />
        <Input
          id="warehouse-capacity"
          placeholder="Enter Capacity"
          label="Warehouse Capacity (m³)"
          value={formValues.capacity}
          // onChange={(e) => setFormValues({ ...formValues, capacity: e.target.value })}
          onChange={(e) => {
            const val = e.target.value;
            setFormValues((prev) => ({ ...prev, capacity: val }));
            validateField('capacity', val);
          }}
          error={errors.capacity}
        />
        {user?.user_level === 2 && (
          <Dropdown
            required
            id={'district_id'}
            label="District"
            placeholder="Select District"
            options={districts.map((district) => ({
              label: district.name,
              value: district.id.toString(),
            }))}
            value={formValues.district_id}
            onChange={(val) => {
              // This is the key change: update the form value, which triggers the new useEffect
              setFormValues((prev) => ({
                ...prev,
                district_id: val,
                assigned_to_inventory_manager: [], // Clear selected manager when district changes
              }));
              validateField('district_id', val);
            }}
            error={errors.district_id}
          />
        )}

        {user?.user_level === 2 && (
          <Dropdown
            disabled={!formValues.district_id || inventoryManagerList?.length === 0}
            id="assign-inventory-manager"
            label="Assign Inventory Manager"
            placeholder={
              !formValues.district_id
                ? 'Please select a district first'
                : inventoryManagerList?.length > 0
                  ? 'Select Inventory Manager'
                  : 'No inventory manager found for selected district'
            }
            value={
              Array.isArray(formValues.assigned_to_inventory_manager) &&
              formValues.assigned_to_inventory_manager.length > 0 &&
              formValues.assigned_to_inventory_manager[0] !== undefined
                ? formValues.assigned_to_inventory_manager[0].toString()
                : ''
            }
            onChange={(val) => {
              setFormValues((prev) => ({
                ...prev,
                assigned_to_inventory_manager: val ? [Number(val)] : [],
              }));
            }}
            options={inventoryManagerList?.map((inventoryManager) => ({
              label: inventoryManager.name,
              value: inventoryManager.id.toString(),
            }))}
            error={errors.assigned_to_inventory_manager}
          />
        )}
        {user?.category_id === 1 && (
          <Dropdown
            disabled={!user.district_id || inventoryManagerList?.length === 0}
            id="assign-inventory-manager"
            label="Assign Inventory Manager"
            placeholder={
              !formValues.district_id
                ? 'Please select a district first'
                : inventoryManagerList?.length > 0
                  ? 'Select Inventory Manager'
                  : 'No inventory manager found for your district'
            }
            value={
              Array.isArray(formValues.assigned_to_inventory_manager) &&
              formValues.assigned_to_inventory_manager.length > 0 &&
              formValues.assigned_to_inventory_manager[0] !== undefined
                ? formValues.assigned_to_inventory_manager[0].toString()
                : ''
            }
            onChange={(val) => {
              setFormValues((prev) => ({
                ...prev,
                assigned_to_inventory_manager: val ? [Number(val)] : [],
              }));
            }}
            options={inventoryManagerList?.map((inventoryManager) => ({
              label: inventoryManager.name,
              value: inventoryManager.id.toString(),
            }))}
            error={errors.assigned_to_inventory_manager}
          />
        )}

        <Input
          id="address"
          placeholder="Enter Address"
          required
          label="Address"
          value={formValues.address}
          onChange={(e) => {
            const val = e.target.value;
            setFormValues((prev) => ({ ...prev, address: val }));
            validateField('address', val);
          }}
          error={errors.address}
        />
        <Row className="items-end gap-2">
          <Input
            id="latitude"
            placeholder=""
            type="number"
            label="Latitude"
            value={formValues.lat?.toString() ?? ''}
            onChange={(e) => {
              const val = parseFloat(e.target.value) || 0;
              setFormValues((prev) => ({ ...prev, lat: val }));
              validateField('lat', val);
            }}
            error={errors.lat}
          />
          <Input
            id="longitude"
            placeholder=""
            type="number"
            label="Longitude"
            value={formValues.long?.toString() ?? ''}
            onChange={(e) => {
              const val = parseFloat(e.target.value) || 0;
              setFormValues((prev) => ({ ...prev, long: val }));
              validateField('long', val);
            }}
            error={errors.long}
          />

          <div className="flex flex-col justify-end">
            <Button
              className="md:ml-3 p-1.5 border border-primary/30 bg-primary/10"
              variant="ghost"
              icon="Location01Icon"
              iconSize={20}
              iconClassName="m-0 text-primary "
              ariaLabel="notification"
              onClick={handleLocation}
            />
          </div>
        </Row>
        <Toggle id="123" isChecked={isChecked} setIsChecked={setIsChecked} />
      </form>
      <Map
        show={isMapOpen}
        position={
          formValues.lat != null && formValues.long != null
            ? [formValues.lat, formValues.long]
            : [30.31, 78.06]
        }
        setPosition={setFormValues}
        onClose={() => {
          setIsMapOpen(false);
        }}
      />
    </Modal>
  ) : null;
};

export default WarehouseFormModal;
