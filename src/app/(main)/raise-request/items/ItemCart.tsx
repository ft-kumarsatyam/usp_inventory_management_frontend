'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  CardWrapper,
  Dropdown,
  Icon,
  ItemCard,
  Loader,
  NoContent,
  NotificationModal,
  Pagination,
  Row,
  SearchBar,
  Typography,
} from '@/components';
import debounce from 'lodash/debounce';
import FilterPanel from './FilterPanel';
import {
  getProducts,
  setSelectDistrict,
  setSearchQuery,
  setSelectItemLabel,
  setSelectConsumableType,
  setSelectSportId,
  setSelectCategory,
  setLimit,
  setPage,
} from '@/store/slices/productSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { getDistricts } from '@/store/slices/getDistrictSlice';
import { addToCart } from '@/store/slices/cartSlice';
import { getCartItem } from '@/store/slices/getCartItemSlice';
import { fetchCategoryTree } from '@/store/slices/getCatgeoryTreeSlice';

const ItemCart = () => {
  const dispatch = useAppDispatch();
  const { products, filters, productFetched, pagination } = useAppSelector(
    (state) => state.getProducts
  );
  const { data: sports } = useAppSelector((state) => state.sports);
  const [quantities, setQuantities] = useState<{ [key: number]: number }>({});
  const {
    districts,
    loading: districtsLoading,
    fetched: districtsFetched,
  } = useAppSelector((state) => state.districts);
  const [district, setDistrict] = useState<number | null>(null);
  const { carts } = useAppSelector((state) => state.getCartItem);
  const { user } = useAppSelector((state) => state.profile);
  const { data } = useAppSelector((state) => state.fetchCategoryTree);
  const { lastResponse } = useAppSelector((state) => state.addToCart);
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
    if (user?.user_level !== 5) return;

    const matchDistrict = [
      { id: 1, name: 'Almora' },
      { id: 2, name: 'Bageshwar' },
      { id: 3, name: 'Chamoli' },
      { id: 4, name: 'Champawat' },
      { id: 5, name: 'Dehradun' },
      { id: 7, name: 'Haridwar' },
      { id: 8, name: 'Nainital' },
      { id: 9, name: 'Pauri Garhwal' },
      { id: 10, name: 'Pithoragarh' },
      { id: 11, name: 'Rudraprayag' },
      { id: 12, name: 'Tehri Garhwal' },
      { id: 27, name: 'Udham Singh Nagar' },
      { id: 13, name: 'Uttarkashi' },
    ];

    const setDefaultDistrict = () => {
      setDistrict(12);
      dispatch(setSelectDistrict('12'));
    };

    if (!navigator.geolocation) {
      setDefaultDistrict();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();

          const state = data.address?.state;
          const districtName = data.address?.state_district || '';

          if (state !== 'Uttarakhand') {
            setDefaultDistrict();
            return;
          }

          const match = matchDistrict.find((d) =>
            districtName.toLowerCase().includes(d.name.toLowerCase())
          );

          const districtId = match ? match.id : 12;
          setDistrict(districtId);
          dispatch(setSelectDistrict(districtId.toString()));
        } catch (error: unknown) {
          console.error('Error resolving location:', error);
          setDefaultDistrict();
        }
      },
      () => {
        setDefaultDistrict();
      },
      { timeout: 10000 }
    );
  }, [dispatch, user?.user_level]);

  const debouncedSearch = useMemo(
    () =>
      debounce((val: string) => {
        dispatch(setSearchQuery(val));
      }, 500),
    [dispatch]
  );

  useEffect(() => {
    dispatch(getCartItem());
  }, [dispatch]);

  const effectiveDistrict = filters.selectDistrict ? Number(filters.selectDistrict) : district;

  useEffect(() => {
    if (effectiveDistrict && user?.user_level === 5) {
      dispatch(fetchCategoryTree(effectiveDistrict));
    } else {
      dispatch(fetchCategoryTree(user?.district_id ?? 0));
    }
  }, [dispatch, effectiveDistrict, user?.district_id, user?.user_level]);

  useEffect(() => {
    if (effectiveDistrict && user?.user_level === 5) {
      dispatch(
        getProducts({
          districtId: effectiveDistrict,
          params: {
            search: filters.searchQuery || undefined,
            item_label: filters.itemLabel || undefined,
            item_type: filters.consumableType || undefined,
            sport_id: filters.sportId ? Number(filters.sportId) : undefined,
            category_id: filters.categoryId ? Number(filters.categoryId) : undefined,
          },
        })
      );
    } else {
      dispatch(
        getProducts({
          districtId: user?.district_id ?? 1,
          params: {
            search: filters.searchQuery || undefined,
            item_label: filters.itemLabel || undefined,
            item_type: filters.consumableType || undefined,
            sport_id: filters.sportId ? Number(filters.sportId) : undefined,
            category_id: filters.categoryId ? Number(filters.categoryId) : undefined,
          },
        })
      );
    }
  }, [dispatch, effectiveDistrict, filters, user?.district_id, user?.user_level]);

  useEffect(() => {
    if (!districtsFetched && !districtsLoading && user?.user_level === 5) dispatch(getDistricts());
  }, [dispatch, districtsFetched, districtsLoading, user?.user_level]);

  const handleQuantityChange = (index: number, value: number) => {
    setQuantities((prev) => ({
      ...prev,
      [index]: value,
    }));
  };

  const filterActions = {
    searchQuery: setSearchQuery,
    itemLabel: setSelectItemLabel,
    consumableType: setSelectConsumableType,
    sportId: setSelectSportId,
    selectDistrict: setSelectDistrict,
    categoryId: setSelectCategory,
  };

  const handleRemoveFilter = (filterKey: keyof typeof filters) => {
    const action = filterActions[filterKey];
    if (action) {
      dispatch(action(''));
    }
  };

  const handleAddToCart = async (id: number, index: number) => {
    const quantity = quantities[index] || 0;
    if (!quantity) return;

    try {
      await dispatch(
        addToCart({
          userId: user?.id ?? 0,
          category_id: id,
          quantity,
          district_id: user?.user_level === 5 ? effectiveDistrict! : user?.district_id,
        })
      ).unwrap();

      dispatch(getCartItem());

      setQuantities((prev) => ({
        ...prev,
        [index]: 0,
      }));

      setNotification({
        show: true,
        type: 'success',
        message: lastResponse?.message || 'Item added successfully',
      });
    } catch (err) {
      const apiMessage = (err as { message?: string })?.message;

      setNotification({
        show: true,
        type: 'wrong',
        message:
          apiMessage || 'Not enough stock available. Please reduce the quantity and try again.',
      });
    }
  };

  return (
    <div className="relative">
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
      <CardWrapper className={`${carts[0]?.total_quantity ? 'mb-18' : ''}`}>
        <Row className="gap-2 mb-4">
          <SearchBar
            className="w-full"
            value={filters.searchQuery}
            onChange={(val) => debouncedSearch(val)}
            onSearch={(val) => dispatch(setSearchQuery(val))}
          />
          {user?.user_level === 5 && (
            <Dropdown
              id="end-user-select-district"
              className="w-1/3"
              placeholder="Select District"
              options={districts.map((district) => ({
                label: district.name,
                value: district.id.toString(),
              }))}
              value={filters.selectDistrict}
              onChange={(val) => dispatch(setSelectDistrict(val))}
            />
          )}
        </Row>

        <Row className="flex-col lg:flex-row items-start justify-start gap-4">
          <CardWrapper className="w-full lg:w-1/3 pb-0 lg:sticky top-0">
            <FilterPanel />
          </CardWrapper>

          <CardWrapper noShadow noBorder className="w-full p-0">
            {Object.keys(filters).length > 0 && (
              <Row className="flex-wrap justify-start gap-2 text-xs text-ink">
                {filters.searchQuery && (
                  <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                    <strong>Search Result For: </strong>
                    {filters.searchQuery}
                    <Icon
                      size={14}
                      onClick={() => handleRemoveFilter('searchQuery')}
                      name="Cancel01Icon"
                    />
                  </span>
                )}
                {filters.categoryId && (
                  <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                    <strong>Category: </strong>
                    {data?.data?.find((cat) => cat.id === Number(filters.categoryId))
                      ?.category_name ?? filters.categoryId}
                    <Icon
                      size={14}
                      onClick={() => handleRemoveFilter('categoryId')}
                      name="Cancel01Icon"
                    />
                  </span>
                )}
                {filters.itemLabel && (
                  <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                    <strong>Label:</strong> {filters.itemLabel}
                    <Icon
                      size={14}
                      onClick={() => handleRemoveFilter('itemLabel')}
                      name="Cancel01Icon"
                    />
                  </span>
                )}
                {filters.consumableType && (
                  <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                    <strong>Type:</strong> {filters.consumableType}
                    <Icon
                      size={14}
                      onClick={() => handleRemoveFilter('consumableType')}
                      name="Cancel01Icon"
                    />
                  </span>
                )}
                {filters.sportId && (
                  <span className="bg-mist px-3 py-1 rounded-full flex items-center gap-1">
                    <strong>Sport:</strong>{' '}
                    {sports?.find((sport) => sport.id === Number(filters.sportId))?.name ??
                      filters.sportId}
                    <Icon
                      size={14}
                      onClick={() => handleRemoveFilter('sportId')}
                      name="Cancel01Icon"
                    />
                  </span>
                )}
              </Row>
            )}
            {!productFetched ? (
              <Row className="justify-center min-h-80">
                <Loader />
              </Row>
            ) : products?.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
                  {products.map((product, ind) => (
                    <ItemCard
                      key={ind}
                      index={ind}
                      categoryName={product.parent.category_name}
                      subCategoryItems={product.category_name}
                      img={buildImageUrl(product.upload_image)}
                      totalQuantity={product.quantity.totalItems}
                      quantities={quantities[ind] || 0}
                      handleQuantityChange={handleQuantityChange}
                      onAddToCart={() => handleAddToCart(product.id, ind)}
                    />
                  ))}
                </div>

                <div className="mt-6 mb-2">
                  <Pagination
                    totalPages={pagination?.totalPages || 1}
                    currentPage={pagination?.currentPage || 1}
                    onPageChange={(page) => dispatch(setPage(page))}
                    onRecordsPerPageChange={(limit) => dispatch(setLimit(limit))}
                    recordsPerPage={pagination?.totalSubCategories || 10}
                  />
                </div>
              </>
            ) : (
              <NoContent
                icon="FootballIcon"
                title="No Product found"
                subtitle="No Product match with current filters. You can adjust the filters or change the district."
              />
            )}
          </CardWrapper>
        </Row>
      </CardWrapper>
      {carts[0]?.total_quantity && (
        <Row className="fixed bottom-0 left-0 bg-white drop-shadow-xl/70 z-50 p-5 justify-end gap-6 w-full">
          <Row className="gap-2">
            <Icon name="ShoppingCart02Icon" size={24} />
            <Typography className="text-base font-medium">
              {carts[0].total_quantity} item{carts[0].total_quantity > 1 && 's'} added in cart
            </Typography>
          </Row>
          <Button className="mr-4" text="View Cart" navigateTo="/raise-request/items/cart" />
        </Row>
      )}
    </div>
  );
};

export default ItemCart;
