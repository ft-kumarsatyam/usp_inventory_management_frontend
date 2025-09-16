'use client';
import { Row, StatCard } from '@/components';
import { StatCardProps } from '@/components/molecules/StatCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { getWarehouseItemStats } from '@/store/slices/getWarehouseItemIdStats';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const StatsCard = () => {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const getSeachParamswarehouseId = searchParams.get('warehouseId');

  const { warehouseItemStatsState, fetched } = useAppSelector((state) => state.warehouseItemStats);

  useEffect(() => {
    if (!fetched) {
      dispatch(getWarehouseItemStats({ warehouseId: Number(getSeachParamswarehouseId) }));
    }
  }, [dispatch, getSeachParamswarehouseId, fetched]);

  const productstats: StatCardProps[] = [
    {
      label: 'Total Items',
      value: warehouseItemStatsState?.totalResults,
      icon: 'PackageIcon',
      color: 'ocean',
    },
    {
      label: 'In Stock Items',
      value: warehouseItemStatsState?.statusCounts['In stock'],
      icon: 'PackageSearchIcon',
      color: 'emerald',
    },
    {
      label: 'New Items',
      value: warehouseItemStatsState?.conditionCounts.New,
      icon: 'NewReleasesIcon',
      color: 'indigo',
    },
    {
      label: 'Items In Use',
      value: warehouseItemStatsState?.statusCounts['In use'],
      icon: 'Activity01Icon',
      color: 'primary',
    },
    {
      label: 'Damaged Items',
      value: warehouseItemStatsState?.conditionCounts.Damaged,
      icon: 'Alert01Icon',
      color: 'sunbeam',
    },
    {
      label: 'Lost Items',
      value: warehouseItemStatsState?.statusCounts.Lost,
      icon: 'CancelCircleIcon',
      color: 'flame',
    },
  ];

  return (
    <>
      <Row className="flex justify-start w-full gap-2 my-4 overflow-x-auto whitespace-nowrap scroll-hide">
        {productstats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </Row>
    </>
  );
};
export default StatsCard;
