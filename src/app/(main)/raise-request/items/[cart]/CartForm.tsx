'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  CardWrapper,
  CategorySelect,
  Column,
  Dropdown,
  Icon,
  Input,
  Loader,
  NoContent,
  NotificationModal,
  Row,
  Typography,
} from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getDistricts } from '@/store/slices/getDistrictSlice';
import { cartItemFormSchema, cartItemFields } from '@/schemas/cartItemSubmit.schema';
import z from 'zod';
import { cartItemsRequest, resetCartRequestState } from '@/store/slices/cartRequestSlice';
import { fetchCategoryTree } from '@/store/slices/getCatgeoryTreeSlice';
import { fetchQuantity, resetQuantity } from '@/store/slices/getQuantitySlice';
import { addToCart } from '@/store/slices/cartSlice';
import ItemListTable from './ItemListTable';
import { getCartItem } from '@/store/slices/getCartItemSlice';
import { editItem, setIsEditing, setSelectedItem } from '@/store/slices/editCartItemSlice';

type FormState = cartItemFields;

export const CartForm = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { carts, cartFetched } = useAppSelector((state) => state.getCartItem);
  const { user } = useAppSelector((state) => state.profile);
  const { data } = useAppSelector((state) => state.fetchCategoryTree);
  const { data: info } = useAppSelector((state) => state.getQuantity);
  const {
    districts,
    loading: districtsLoading,
    fetched: districtsFetched,
  } = useAppSelector((state) => state.districts);
  const { loading: submitting, error } = useAppSelector((state) => state.cartItemsRequest);
  const [form, setForm] = useState<FormState>({
    activityName: '',
    purpose: '',
    fromDate: '',
    toDate: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const today = new Date().toISOString().split('T')[0];
  const selectedDistrictId = carts[0]?.district_id ?? null;
  const selectedDistrictName = districts.find((d) => d.id === selectedDistrictId)?.name ?? '-';
  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState<number | null>(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<number | null>(null);
  const [quantityNeeded, setQuantityNeeded] = useState<number>();
  const { isEditing, selectedItem } = useAppSelector((state) => state.editCartItem);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'wrong';
    message: string;
  }>({
    show: false,
    type: 'success',
    message: '',
  });

  useEffect(() => {
    dispatch(getCartItem());
  }, [dispatch]);

  useEffect(() => {
    if (isEditing && selectedItem) {
      setLoadingEdit(true);

      // clear first
      setSelectedMainCategoryId(null);
      setSelectedSubCategoryId(null);
      setQuantityNeeded(undefined);

      // then fill in after a tick
      const timer = setTimeout(() => {
        setSelectedMainCategoryId(selectedItem.subCategoryId ? selectedItem.subCategoryId : null);
        setSelectedSubCategoryId(selectedItem.categoryId ?? null);
        setQuantityNeeded(selectedItem.quantityNeeded ?? undefined);
        setLoadingEdit(false);
      }, 0);

      return () => clearTimeout(timer);
    } else {
      setSelectedMainCategoryId(null);
      setSelectedSubCategoryId(null);
      setQuantityNeeded(undefined);
      setLoadingEdit(false);
    }
  }, [selectedItem, isEditing]);

  useEffect(() => {
    if (!districtsFetched && !districtsLoading && user?.user_level === 5) {
      dispatch(getDistricts());
    }
  }, [dispatch, districtsFetched, districtsLoading, user?.user_level]);

  useEffect(() => {
    if (selectedDistrictId) {
      dispatch(fetchCategoryTree(selectedDistrictId));
    }
  }, [dispatch, selectedDistrictId]);

  useEffect(() => {
    if (selectedDistrictId && selectedSubCategoryId) {
      dispatch(
        fetchQuantity({ districtId: selectedDistrictId, subCategoryId: selectedSubCategoryId })
      );
    } else {
      dispatch(resetQuantity());
    }
  }, [dispatch, selectedDistrictId, selectedSubCategoryId]);

  useEffect(() => {
    return () => {
      dispatch(resetCartRequestState());
    };
  }, [dispatch]);

  const validateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    const fieldSchema = z.object({ [key]: cartItemFormSchema.shape[key] });
    const result = fieldSchema.safeParse({ [key]: value });
    setErrors((prev) => ({
      ...prev,
      [key]: result.success ? '' : result.error.issues[0].message,
    }));
  };

  const updateForm = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === 'fromDate' && prev.toDate && value > prev.toDate ? { toDate: '' } : {}),
    }));

    validateField(key, value);
  };

  const handleSubmit = () => {
    const parsed = cartItemFormSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof FormState, string>> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof FormState;
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (!selectedDistrictId) {
      setNotification({
        show: true,
        type: 'wrong',
        message: 'District is missing. Please try again.',
      });
      return;
    }

    dispatch(
      cartItemsRequest({
        userId: user?.id,
        cartPayload: {
          district_id: selectedDistrictId,
          activity_name: form.activityName,
          purpose_of_use: form.purpose,
          from_date: form.fromDate,
          to_date: form.toDate,
        },
      })
    )
      .unwrap()
      .then(() => {
        setNotification({
          show: true,
          type: 'success',
          message: 'Cart submitted successfully!',
        });
        setTimeout(() => {
          router.push('/raise-request');
        }, 2000);
      })
      .catch(() => {
        setNotification({
          show: true,
          type: 'wrong',
          message: 'Item request already raised. Cannot submit another.',
        });
      });
  };

  const handleCategoryChange = (mainId: number | null, subId: number | null) => {
    setSelectedMainCategoryId(mainId);
    setSelectedSubCategoryId(subId);
    if (!mainId || !subId) {
      setQuantityNeeded(undefined);
    }
  };

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        userId: user?.id ?? 0,
        category_id: selectedSubCategoryId ?? 0,
        quantity: quantityNeeded ?? 0,
        district_id: selectedDistrictId ? selectedDistrictId : user?.district_id,
      })
    )
      .unwrap()
      .then(() => {
        dispatch(getCartItem());
        setSelectedMainCategoryId(null);
        setSelectedSubCategoryId(null);
        setQuantityNeeded(undefined);
        setNotification({
          show: true,
          type: 'success',
          message: 'Item added successfully',
        });
      })
      .catch((err) => {
        const apiMessage = (err as { message?: string })?.message;
        setNotification({
          show: true,
          type: 'wrong',
          message:
            apiMessage || 'Not enough stock available. Please reduce the quantity and try again.',
        });
      });
  };

  const handleUpdateItemToCart = () => {
    if (!selectedItem.id || !selectedSubCategoryId || !quantityNeeded) return;

    dispatch(
      editItem({
        id: selectedItem.id,
        category_id: selectedSubCategoryId,
        quantity: quantityNeeded,
      })
    )
      .unwrap()
      .then(() => {
        setNotification({
          show: true,
          type: 'success',
          message: 'Item updated successfully!',
        });
        dispatch(setIsEditing(false));
        dispatch(setSelectedItem(null));
        setSelectedMainCategoryId(null);
        setSelectedSubCategoryId(null);
        setQuantityNeeded(undefined);
        dispatch(getCartItem());
      })
      .catch((err) => {
        const apiMessage = (err as { message?: string })?.message;
        setNotification({
          show: true,
          type: 'wrong',
          message: apiMessage || 'Failed to update item. Please try again.',
        });
      });
  };

  return (
    <>
      <NotificationModal
        show={notification.show}
        title={notification.type === 'success' ? 'Success' : 'Error'}
        type={notification.type}
        message={notification.message}
        onClose={() =>
          setNotification((prev) => ({
            ...prev,
            show: false,
          }))
        }
      />
      {!cartFetched ? (
        <CardWrapper className="py-48">
          <Loader />
        </CardWrapper>
      ) : carts[0]?.total_quantity ? (
        <Row className="gap-4 items-start">
          <Column className="w-1/2">
            <CardWrapper>
              <Row className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                <Input
                  id="Event/Activity Name"
                  label="Event/Activity Name"
                  required
                  value={form.activityName}
                  onChange={(e) => updateForm('activityName', e.target.value)}
                  error={errors.activityName || ''}
                />

                <Dropdown
                  id="Purpose of use"
                  label="Purpose of use"
                  required
                  options={[
                    { label: 'Coaching Camps', value: 'Coaching Camps' },
                    { label: 'Equipment Testing', value: 'Equipment Testing' },
                    { label: 'Fitness Programs', value: 'Fitness Programs' },
                    { label: 'Government Sports Events', value: 'Government Sports Events' },
                    { label: 'Selection Trials', value: 'Selection Trials' },
                    { label: 'Technical Sessions', value: 'Technical Sessions' },
                    { label: 'Tournaments', value: 'Tournaments' },
                    { label: 'Training Sessions', value: 'Training Sessions' },
                    { label: 'Workshops Sessions', value: 'Workshops Sessions' },
                  ]}
                  value={form.purpose}
                  onChange={(val: string) => updateForm('purpose', val)}
                  error={errors.purpose || ''}
                />

                <Input
                  required
                  label="From Date"
                  type="date"
                  id="From Date"
                  value={form.fromDate}
                  onChange={(e) => updateForm('fromDate', e.target.value)}
                  min={today}
                  error={errors.fromDate || ''}
                />

                <Input
                  required
                  label="To Date"
                  type="date"
                  id="To Date"
                  value={form.toDate}
                  onChange={(e) => updateForm('toDate', e.target.value)}
                  min={form.fromDate || today}
                  disabled={!form.fromDate}
                  error={errors.toDate || ''}
                />
              </Row>

              {user?.user_level === 5 && (
                <Row className="mt-3">
                  <Input
                    id="District"
                    label="District"
                    required
                    value={selectedDistrictName}
                    disabled
                  />
                </Row>
              )}

              {isEditing && !loadingEdit ? (
                <div key="edit">
                  <Row>
                    <Typography variant="base" className="mt-6 mb-3">
                      Edit Item
                    </Typography>
                    <Icon
                      name="Cancel01Icon"
                      className="hover:text-slate"
                      onClick={() => {
                        dispatch(setIsEditing(false));
                        dispatch(setSelectedItem(null));
                        setSelectedMainCategoryId(null);
                        setSelectedSubCategoryId(null);
                        setQuantityNeeded(undefined);
                      }}
                    />
                  </Row>
                  <Row className="items-end gap-3">
                    <Row className="flex-1">
                      <CategorySelect
                        key={`${selectedMainCategoryId}-${selectedSubCategoryId}`}
                        required
                        id="edit_category"
                        label="Select Item"
                        value={data?.data || []}
                        onChange={handleCategoryChange}
                        placeholder="Select Category"
                        selectedMainCategoryId={selectedMainCategoryId}
                        selectedSubCategoryId={selectedSubCategoryId}
                        disabled
                      />
                    </Row>

                    <Row className="w-26">
                      <Input
                        required
                        id="Qty. Needed"
                        label="Qty. Needed"
                        type="number"
                        value={quantityNeeded !== undefined ? quantityNeeded : ''}
                        onChange={(e) => {
                          const value = e.target.value;

                          if (value === '') {
                            setQuantityNeeded(undefined);
                            return;
                          }

                          let num = parseInt(value, 10);
                          if (isNaN(num)) return;

                          if (num < 1) num = 1;
                          if (info?.quantity != null && num > info.quantity) num = info.quantity;

                          setQuantityNeeded(num);
                        }}
                        disabled={!(selectedMainCategoryId && selectedSubCategoryId)}
                      />
                    </Row>

                    <Row className="w-26">
                      <Row className="w-26">
                        <Input
                          id="Available Qty."
                          label="Available Qty."
                          value={info?.quantity?.toString() ?? ''}
                          disabled
                        />
                      </Row>
                    </Row>

                    <Row className="items-end">
                      <Button text="Update" variant="secondary" onClick={handleUpdateItemToCart} />
                    </Row>
                  </Row>
                </div>
              ) : (
                <div key="add">
                  <Typography variant="base" className="mt-6 mb-3">
                    Add other Item
                  </Typography>
                  <Row className="items-end gap-3">
                    <Row className="flex-1">
                      <CategorySelect
                        key={`${selectedMainCategoryId ?? 'none'}-${selectedSubCategoryId ?? 'none'}`}
                        id="item_category"
                        label="Category"
                        value={data?.data || []}
                        onChange={handleCategoryChange}
                        placeholder="Select Category"
                        selectedMainCategoryId={selectedMainCategoryId}
                        selectedSubCategoryId={selectedSubCategoryId}
                      />
                    </Row>

                    <Row className="w-26">
                      <Input
                        id="Qty. Needed"
                        label="Qty. Needed"
                        type="number"
                        value={quantityNeeded ?? ''}
                        onChange={(e) => {
                          const value = e.target.value;

                          if (value === '') {
                            setQuantityNeeded(undefined);
                            return;
                          }
                          const num = parseInt(value, 10);
                          if (!isNaN(num)) {
                            if (num < 1) {
                              setQuantityNeeded(1);
                            } else if (info?.quantity != null && num > info.quantity) {
                              setQuantityNeeded(info.quantity);
                            } else {
                              setQuantityNeeded(num);
                            }
                          }
                        }}
                        disabled={!(selectedMainCategoryId && selectedSubCategoryId)}
                      />
                    </Row>

                    <Row className="w-26">
                      <Input
                        id="Available Qty."
                        label="Available Qty."
                        value={info?.quantity?.toString() ?? ''}
                        disabled
                      />
                    </Row>

                    <Row className="items-end">
                      <Button
                        text="Add"
                        icon="Add01Icon"
                        iconSize={16}
                        iconClassName="m-0"
                        variant="secondary"
                        onClick={handleAddToCart}
                        className={
                          !quantityNeeded
                            ? 'bg-fog border border-silver text-smoke cursor-not-allowed'
                            : undefined
                        }
                        disabled={!quantityNeeded && true}
                      />
                    </Row>
                  </Row>
                </div>
              )}

              <Column className="mt-8">
                <Row className="justify-end mb-2">
                  {Object.values(errors).some((err) => err) && (
                    <p className="text-xs text-alert">Please fill out all mandatory fields.</p>
                  )}
                  {error && <p className="text-xs text-alert">{error}</p>}
                </Row>
                <Row className="justify-end gap-2">
                  <Button
                    text="Cancel"
                    variant="ghost"
                    className="px-8"
                    onClick={() => router.back()}
                    disabled={submitting}
                  />
                  <Button
                    text={submitting ? 'Submitting...' : 'Submit'}
                    variant="primary"
                    className="px-8"
                    onClick={handleSubmit}
                    disabled={submitting}
                  />
                </Row>
              </Column>
            </CardWrapper>
          </Column>
          <Column className="w-1/2">
            <ItemListTable />
          </Column>
        </Row>
      ) : (
        <CardWrapper className="pt-20 pb-20">
          <NoContent
            icon="PackageOpenIcon"
            title="Your cart is empty"
            subtitle="Looks like you haven’t added anything yet. Start exploring products to fill it up!"
          />
          <Row className="mt-5 gap-2 justify-center">
            <Button text="Home" variant="primary" navigateTo="/dashboard" />
            <Button text="Add Items" variant="secondary" navigateTo="/raise-request/items" />
          </Row>
        </CardWrapper>
      )}
    </>
  );
};
