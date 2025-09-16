'use client';
import { useEffect } from 'react';
import { Row } from '@/components';
import StatCard, { StatCardProps } from '@/components/molecules/StatCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getItemCount } from '@/store/slices/getItemCountSlice';

const StatsCards = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.profile);
  const { itemCountState, fetched } = useAppSelector((state) => state.itemCountData);
  const stats: StatCardProps[] = [
    {
      label: 'Total Items',
      value: itemCountState?.totalResults,
      icon: 'PackageIcon',
      color: 'ocean',
    },
    {
      label: 'In Stock Items',
      value: itemCountState?.statusCounts['In stock'],
      icon: 'PackageSearchIcon',
      color: 'emerald',
    },
    {
      label: 'New Items',
      value: itemCountState?.conditionCounts.New,
      icon: 'NewReleasesIcon',
      color: 'indigo',
    },
    {
      label: 'Items In Use',
      value: itemCountState?.statusCounts['In use'],
      icon: 'Activity01Icon',
      color: 'primary',
    },
    {
      label: 'Damaged Items',
      value: itemCountState?.conditionCounts?.Damaged,
      icon: 'Alert01Icon',
      color: 'sunbeam',
    },
    {
      label: 'Lost Items',
      value: itemCountState?.conditionCounts?.Damaged,
      icon: 'CancelCircleIcon',
      color: 'flame',
    },
  ];

  useEffect(() => {
    if (!fetched && user?.user_level !== 5) {
      dispatch(getItemCount());
    }
  }, [dispatch, fetched, user, user?.user_level]);

  return (
    <>
      {user?.user_level !== 5 && (
        <>
          <Row className="flex my-4 gap-2 overflow-x-auto whitespace-nowrap justify-start scroll-hide">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </Row>
        </>
      )}
    </>
  );
};

export default StatsCards;
