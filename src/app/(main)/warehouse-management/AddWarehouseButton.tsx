'use client';
import { useCallback, useState } from 'react';
import { Button, NotificationModal } from '@/components';
import WarehouseFormModal from './WarehouseFormModal';
import api from '@/lib/api';
import { warehouseFormSchemaFields } from '@/schemas/createWarehouse.schema';
import { AxiosError } from 'axios';
import { useAppSelector } from '@/store/hooks';
type Status = {
  status: boolean;
  message?: string;
};

export const AddWarehouseButton = ({ triggerRefresh }: { triggerRefresh: () => Promise<void> }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [editData, setEditData] = useState<Partial<warehouseFormSchemaFields> | undefined>(
    undefined
  );

  const [isUnsuccessful, setIsUnsuccessful] = useState<Status>({ status: false, message: '' });
  const [isAddSuccessful, setIsAddSuccessful] = useState<Status>({ status: false, message: '' });
  const { user } = useAppSelector((state) => state.profile);

  const addMessage =
    user?.user_level === 2
      ? 'Warehouse addded successfully'
      : 'Warehouse request sent successfully.';

  const handleAddWarehouse = () => {
    setFormMode('add');
    setEditData(undefined);
    setModalVisible(true);
    triggerRefresh();
  };

  const handleSubmit = () => {
    // Call API to create a warehouse here
    setModalVisible(false);
  };
  const addWarehouse = useCallback(
    async (payload: warehouseFormSchemaFields) => {
      try {
        const { data } = await api.post('/warehouse', payload);
        setIsAddSuccessful((val) => ({ ...val, status: true, message: data.message }));
        if (data && triggerRefresh) {
          triggerRefresh();
          setModalVisible(false);
        }
      } catch (e) {
        const err = e as AxiosError<{ error: string; field?: string }>;
        console.error(e);
        setIsUnsuccessful((val) => ({
          ...val,
          status: true,
          message: err?.response?.data?.error || 'Something went wrong',
        }));
      }
    },
    [triggerRefresh]
  );

  return (
    <>
      <Button
        className="size-xs"
        icon="AddSquareIcon"
        text="Add Warehouse"
        onClick={handleAddWarehouse}
      />
      <WarehouseFormModal
        visible={modalVisible}
        mode={formMode}
        initialValues={editData}
        onClose={() => setModalVisible(false)}
        onSubmit={() => handleSubmit}
        triggerRefresh={triggerRefresh}
        addWarehouse={addWarehouse}
      />
      <NotificationModal
        show={isAddSuccessful.status}
        type="success"
        message={addMessage}
        onClose={() => setIsAddSuccessful({ status: false, message: '' })}
      />
      <NotificationModal
        show={isUnsuccessful.status}
        type="wrong"
        message={isUnsuccessful.message}
        onClose={() => setIsUnsuccessful({ status: false, message: '' })}
      />
    </>
  );
};
