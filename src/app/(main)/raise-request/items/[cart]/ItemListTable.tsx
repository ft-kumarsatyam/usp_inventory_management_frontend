'use client';

import { useMemo, useState } from 'react';
import { CardWrapper, NotificationModal, Table } from '@/components';
import { getCartItem } from '@/store/slices/getCartItemSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Cart, CartItem, removeItemCart } from '@/services/endUserService';
import { setIsEditing, setSelectedItem } from '@/store/slices/editCartItemSlice';

interface TableRow {
  id: number;
  name: string;
  quantity: number;
  cartId: number;
  selectedId: number;
}

const ItemListTable = () => {
  const dispatch = useAppDispatch();
  const { carts } = useAppSelector((state) => state.getCartItem);

  const [removeItemConfirmation, setRemoveItemConfirmation] = useState(false);
  const [selectedRow, setSelectedRow] = useState<TableRow | null>(null);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const tableData: TableRow[] = useMemo(() => {
    if (!carts) return [];
    let counter = 1;
    return carts.flatMap((cart: Cart) =>
      cart.cartItems.map((item: CartItem) => ({
        id: counter++,
        name: item.sub_category_item?.category_name ?? '-',
        quantity: item.quantity,
        cartId: cart.id,
        selectedId: item.id ?? 0,
      }))
    );
  }, [carts]);

  const columns: { header: string; accessor: keyof TableRow }[] = [
    { header: 'S.No.', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Quantity', accessor: 'quantity' },
  ];

  const handleEdit = (row: TableRow) => {
    dispatch(setIsEditing(true));
    const cart = carts.find((c) => c.id === row.cartId);
    const item = cart?.cartItems.find((ci) => ci.id === row.selectedId);

    if (item) {
      dispatch(
        setSelectedItem({
          id: item.id,
          categoryId: item.category_id ?? null,
          subCategoryId: item.sub_category_item?.parent_id ?? null,
          quantityNeeded: item.quantity,
        })
      );
    }
  };

  const handleDelete = (row: TableRow) => {
    setSelectedRow(row);
    setRemoveItemConfirmation(true);
  };

  const confirmRemoveItem = async () => {
    if (!selectedRow) return;

    try {
      const res = await removeItemCart(selectedRow.selectedId);
      dispatch(getCartItem());
      setSuccessMessage(res?.message || 'Item removed successfully');
      setShowSuccessModal(true);
    } catch (err) {
      const apiMessage =
        (err as { message?: string })?.message || 'Failed to remove item. Please try again.';
      setErrorMessage(apiMessage);
      setShowErrorModal(true);
    } finally {
      setRemoveItemConfirmation(false);
      setSelectedRow(null);
    }
  };

  return (
    <>
      <NotificationModal
        show={removeItemConfirmation}
        onClose={() => setRemoveItemConfirmation(false)}
        type="delete"
        title="Delete"
        message="Are you sure you want to remove this item?"
        onConfirm={confirmRemoveItem}
        onCancel={() => setRemoveItemConfirmation(false)}
      />

      {showSuccessModal && (
        <NotificationModal
          show={true}
          type="success"
          title="Success"
          message={successMessage}
          onClose={() => setShowSuccessModal(false)}
        />
      )}

      {showErrorModal && (
        <NotificationModal
          show={true}
          type="wrong"
          title="Error"
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
        />
      )}

      <CardWrapper>
        <Table
          showActions
          columns={columns}
          data={tableData}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </CardWrapper>
    </>
  );
};

export default ItemListTable;
