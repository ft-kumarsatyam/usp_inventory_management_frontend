import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Button, Column, Modal, Typography, Input } from '@/components';
import { getCheckItemToAdd, resetCheckItemToAdd } from '@/store/slices/checkItemToAddSlice';
import { CheckItemToAddResponse } from '@/services/inventoryManagerService';

type AddNewItemProp = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (itemData: CheckItemToAddResponse) => void;
  setScanDetailModal: (open: boolean) => void;
};

const AddNewItemModal = ({ visible, onClose, onSubmit, setScanDetailModal }: AddNewItemProp) => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.checkItemToAdd);
  const [productId, setProductId] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!visible) return null;

  const handleCheck = async () => {
    if (!productId.trim()) {
      setValidationError('Please scan an item or enter a product ID.');
      return;
    }

    setValidationError(null);

    const resultAction = await dispatch(getCheckItemToAdd(productId));

    if (getCheckItemToAdd.fulfilled.match(resultAction)) {
      onSubmit(resultAction.payload);
      setScanDetailModal(true);
      setProductId('');
      onClose();
    }

    if (getCheckItemToAdd.rejected.match(resultAction)) {
      console.error('Failed to fetch product:', resultAction.payload);
    }
  };

  return (
    <Modal
      title="Add New Item"
      declineText="Cancel"
      acceptText={loading ? 'Checking...' : 'Check'}
      onAccept={handleCheck}
      onDecline={() => {
        dispatch(resetCheckItemToAdd());
        setProductId('');
        setValidationError(null);
        onClose();
      }}
    >
      <Column className="space-y-3">
        <Column className="border border-fog rounded-xl px-3 py-4 gap-3">
          <Typography color="text-stone">Scan Barcode</Typography>
          <Button text="Scan Barcode" icon="BarCode02Icon" className="py-2.5 w-auto self-start" />
        </Column>

        <Typography color="text-smoke" align="center">
          OR
        </Typography>

        <Column className="border border-fog rounded-xl px-3 py-4 gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCheck();
            }}
          >
            <Input
              labelClass="text-stone"
              id="Product ID"
              className="py-2"
              label="Product ID"
              placeholder="Enter Product ID Code"
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                if (validationError) setValidationError(null);
              }}
            />
          </form>

          {error && (
            <Typography color="text-red-500" align="center">
              {error}
            </Typography>
          )}
        </Column>
      </Column>

      {validationError && (
        <Typography color="text-alert mt-4" align="center">
          {validationError}
        </Typography>
      )}
    </Modal>
  );
};

export default AddNewItemModal;
