'use client';
import { useEffect } from 'react';
import { Breadcrumb, Row, Typography } from '@/components';
import StatCard, { StatCardProps } from '@/components/molecules/StatCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getSubCategoryStatsSlice } from '@/store/slices/getSubCategoryStatsSlice';
import { useSearchParams } from 'next/navigation';

const Stats = () => {
  const dispatch = useAppDispatch();
  const { data } = useAppSelector((state) => state.getSubCategoryItemId);
  const searchParams = useSearchParams();
  const districtId = searchParams.get('districtId');
  const { data: statsCount } = useAppSelector((state) => state.getSubCategoryStats);

  useEffect(() => {
    if (data?.id) {
      dispatch(
        getSubCategoryStatsSlice({
          subCategoryId: data.id,
          districtId: districtId ? Number(districtId) : null,
        })
      );
    }
  }, [data?.id, dispatch, districtId]);

  const stats: StatCardProps[] = [
    {
      label: 'Total Items',
      value: statsCount?.totalResults || 0,
      icon: 'PackageIcon',
      color: 'ocean',
    },
    {
      label: 'In Stock Items',
      value: statsCount?.statusCounts['In stock'] || 0,
      icon: 'PackageSearchIcon',
      color: 'emerald',
    },
    {
      label: 'New Items',
      value: statsCount?.conditionCounts['New'] || 0,
      icon: 'NewReleasesIcon',
      color: 'indigo',
    },
    {
      label: 'Items In Use',
      value: statsCount?.conditionCounts['Used'] || 0,
      icon: 'Activity01Icon',
      color: 'primary',
    },
    {
      label: 'Damaged Items',
      value: statsCount?.conditionCounts['Damaged'] || 0,
      icon: 'Alert01Icon',
      color: 'sunbeam',
    },
    {
      label: 'Lost Items',
      value: statsCount?.statusCounts['Lost'] || 0,
      icon: 'CancelCircleIcon',
      color: 'flame',
    },
  ];

  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        {data?.category_name
          ? data.category_name.charAt(0).toUpperCase() + data.category_name.slice(1)
          : ''}
      </Typography>
      <Row className="flex my-4 gap-2 overflow-x-auto whitespace-nowrap justify-start scroll-hide">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </Row>
    </>
  );
};

export default Stats;
