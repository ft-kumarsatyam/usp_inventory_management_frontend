'use client';
import { CardWrapper, Row, Typography } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getWarehouseIdSlice } from '@/store/slices/getWarehouseByIdSlice';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const DetailsCard = () => {
  const { user } = useAppSelector((state) => state.profile);
  const searchParams = useSearchParams();
  const getSeachParamswarehouseId = searchParams.get('warehouseId');
  const dispatch = useAppDispatch();
  const { data } = useAppSelector((state) => state.warehouseById);
  useEffect(() => {
    if (getSeachParamswarehouseId) {
      dispatch(getWarehouseIdSlice({ warehouseId: getSeachParamswarehouseId }));
    }
  }, [getSeachParamswarehouseId, dispatch, user?.user_level]);

  const warehouseFields = [
    { label: 'Warehouse Code', value: data?.code ?? '-' },
    { label: 'Warehouse Name', value: data?.name ?? '-' },
    { label: 'Warehouse Capacity', value: data?.capacity ? `${data.capacity} m³` : '-' },
    { label: 'District', value: data?.district.name || '-' },
    {
      label: 'Inventory Manager',
      value: data?.adminWarehouses?.[0]?.Admin?.name ?? '-',
    },
    { label: 'Coordinates', value: data?.lat && data?.long ? `${data.lat}, ${data.long}` : '-' },
    {
      label: 'Status',
      value:
        typeof data?.is_status === 'boolean'
          ? data.is_status
            ? 'Active'
            : 'Inactive'
          : (data?.is_status ?? '-'),
    },
    { label: 'Address Details', value: data?.address ?? '-' },
  ].filter(Boolean);

  return (
    <CardWrapper className="grid grid-cols-4 gap-6">
      {warehouseFields.map(({ label, value }) => (
        <Row key={label} className="flex flex-col items-start justify-start">
          <Typography className="text-gray-500">{label}</Typography>
          <Typography weight="normal" variant="base">
            {String(value)}
          </Typography>
        </Row>
      ))}
    </CardWrapper>
  );
};
export default DetailsCard;
