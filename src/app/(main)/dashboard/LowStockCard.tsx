'use client';
import { useEffect, useState } from 'react';
import {
  Button,
  CardWrapper,
  Chip,
  Column,
  Dropdown,
  Loader,
  NoContent,
  ProgressBar,
  Row,
  Typography,
} from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getDistricts } from '@/store/slices/getDistrictSlice';
import { getSubCategoriesWithCount } from '@/store/slices/getInventory';

function LowStockCard() {
  const [district, setDistrict] = useState<number | undefined>(undefined);

  const { districts } = useAppSelector((state) => state.districts);
  const { user } = useAppSelector((state) => state.profile);
  const { data, inventoryFetched } = useAppSelector((state) => state.getInventory);

  const dispatch = useAppDispatch();

  const stockData =
    data?.data?.map((item) => {
      const left = item?.statusCounts?.['In stock'] ?? 0;
      const total = item?.totalItems ?? 0;
      const progress = total > 0 ? Math.round((left / total) * 100) : 0;

      return {
        label: item?.category_name,
        left,
        total,
        progress,
      };
    }) ?? [];

  useEffect(() => {
    const queryParams: Record<string, unknown> = {
      page: 1,
      limit: 4,
      sort_order: 'asc',
    };

    if (district && district !== 0 && user?.user_level !== 5) {
      queryParams.district_id = district;
    }
    if (user?.user_level !== 5) {
      dispatch(getSubCategoriesWithCount(queryParams));
    }
  }, [dispatch, district, user?.user_level]);

  useEffect(() => {
    if (user?.user_level === 2) dispatch(getDistricts());
  }, [dispatch, user?.user_level]);

  return (
    <>
      {user?.user_level !== 5 && (
        <CardWrapper className="w-full lg:flex-2">
          <Row className="flex-col items-start md:flex-row md:items-center mb-3">
            <Typography className="mb-2 md:m-0" weight="medium">
              Low Stock Alert
            </Typography>

            <Row className="gap-4 md:gap-2">
              {user?.user_level === 2 && (
                <Dropdown
                  id="dashboard-select-district"
                  className="max-w-xs"
                  dropdownText="text-xs"
                  placeholder="Select District"
                  options={districts.map((d) => ({
                    label: d.name,
                    value: d.id.toString(),
                  }))}
                  value={district?.toString() ?? undefined}
                  onChange={(val) => {
                    if (!val) {
                      setDistrict(undefined);
                    } else {
                      setDistrict(Number(val));
                    }
                  }}
                />
              )}

              <Button
                size="xs"
                text="View All"
                variant="ghost"
                className="text-nowrap disabled:text-silver disabled:cursor-not-allowed disabled:-bg-mist disabled:bg-white"
                navigateTo="/dashboard/low-stock-item"
                disabled={stockData.length === 0}
              />
            </Row>
          </Row>

          {!inventoryFetched ? (
            <Row className="justify-center min-h-80">
              <Loader />
            </Row>
          ) : stockData.length > 0 ? (
            stockData.map((item, index) => (
              <Column className="mt-3" key={index}>
                <Row className="mb-3">
                  <Typography variant="sm" weight="medium">
                    {item.label}
                  </Typography>
                  <Chip label={`${item.left} Left`} className="py-1" />
                </Row>

                <ProgressBar progress={item.progress} />

                <Typography color="text-stone" className="text-xs mt-1" align="right">
                  {item.left}/{item.total}
                </Typography>
              </Column>
            ))
          ) : (
            <Row className="items-center justify-center mt-20">
              <NoContent title="No stock found" icon="PackageOutOfStockIcon" />
            </Row>
          )}
        </CardWrapper>
      )}
    </>
  );
}

export default LowStockCard;
