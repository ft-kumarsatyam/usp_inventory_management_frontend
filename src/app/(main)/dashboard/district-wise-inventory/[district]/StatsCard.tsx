'use client';
import { Row, StatCard } from '@/components';
import { StatCardProps } from '@/components/molecules/StatCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getDistrictInventory } from '@/store/slices/getDistrictWiseInventory';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const StatsCard = () => {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const districtId = searchParams.get('districtId');
  const { districtInventory } = useAppSelector((state) => state.districtWiseInventory);

  useEffect(() => {
    dispatch(
      getDistrictInventory({
        district_id: districtId ?? '',
      })
    );
  }, [dispatch, districtId]);

  const statsData =
    districtInventory?.data?.map((inventory) => ({
      id: inventory?.district_id,
      district: inventory?.district_name,
      total: inventory?.totalItems,
      in_stock: inventory?.statusCounts['In stock'],
      new: inventory?.conditionCounts['New'],
      in_use: inventory?.statusCounts['In use'],
      damaged: inventory?.conditionCounts['Damaged'],
      lost: inventory?.statusCounts['Lost'],
    })) || [];

  const productstats: StatCardProps[] = [
    {
      label: 'Total Items',
      value: statsData[0]?.total,
      icon: 'PackageIcon',
      color: 'ocean',
    },
    {
      label: 'In Stock Items',
      value: statsData[0]?.in_stock,
      icon: 'PackageSearchIcon',
      color: 'emerald',
    },
    {
      label: 'New Items',
      value: statsData[0]?.new,
      icon: 'NewReleasesIcon',
      color: 'indigo',
    },
    {
      label: 'Items In Use',
      value: statsData[0]?.in_use,
      icon: 'Activity01Icon',
      color: 'primary',
    },
    {
      label: 'Damaged Items',
      value: statsData[0]?.damaged,
      icon: 'Alert01Icon',
      color: 'sunbeam',
    },
    {
      label: 'Lost Items',
      value: statsData[0]?.lost,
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
