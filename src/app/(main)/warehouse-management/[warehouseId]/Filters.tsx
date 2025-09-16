'use client';
import {
  Accordion,
  Button,
  CardWrapper,
  Column,
  Radio,
  Row,
  SearchBar,
  Typography,
} from '@/components';

import { ProductCodeTable } from './ProductCodeTable';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useEffect, useMemo, useState } from 'react';
import {
  clearAllFilters,
  fetchWarehouseSubCategories,
  setCategoryName,
  setItemLabel,
  setOrder,
  setSportId,
  setConsumableType,
} from '@/store/slices/getWarehouseSubCategoriesByIdSlice';
import { useSearchParams } from 'next/navigation';
import { getSports } from '@/store/slices/sportsSlice';
import { debounce } from 'lodash';
import { exportWarehouseSubCategory } from '@/services/warehouseService';

const Filters = () => {
  const [sportSearchTerm, setSportSearchTerm] = useState<string>('');
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.getWarehouseSubCategory);
  const { data: sports } = useAppSelector((state) => state.sports);
  const searchParams = useSearchParams();
  const getSeachParamswarehouseId = searchParams.get('warehouseId');
  const [sportInput, setSportInput] = useState('');
  // for immediate UI update

  const handleExport = async () => {
    try {
      const res = await exportWarehouseSubCategory({
        warehouseId: getSeachParamswarehouseId ?? '',
        itemLabel: filters.item_label,
        itemType: filters.consumable_type,
        categoryName: filters.category_name,
        sortOrder: filters.sort_order,

        sportId: filters.sport_id ? Number(filters.sport_id) : undefined,
      });

      const blob = new Blob([res], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'inventory_export.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed', error);
    }
  };

  useEffect(() => {
    if (getSeachParamswarehouseId) {
      dispatch(
        fetchWarehouseSubCategories({
          warehouseId: Number(getSeachParamswarehouseId),
          params: filters,
        })
      );
    }
  }, [filters, dispatch, getSeachParamswarehouseId]);

  const debouncedSportSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSportSearchTerm(value.toLowerCase());
      }, 400),
    []
  );

  const handleSportSearch = (value: string) => {
    setSportInput(value);
    debouncedSportSearch(value);
  };

  useEffect(() => {
    const trimmed = sportSearchTerm.trim().toLowerCase();
    if (trimmed) {
      dispatch(getSports({ name: trimmed }));
    } else {
      dispatch(getSports());
    }
  }, [dispatch, sportSearchTerm]);

  useEffect(() => {
    return () => {
      dispatch(clearAllFilters());
    };
  }, [dispatch]);

  return (
    <Row className="flex-wrap items-start gap-3 mt-4 md:flex-nowrap">
      {' '}
      <CardWrapper className="w-full">
        {' '}
        <Row className="w-full mb-3">
          <Typography variant="base">Overall Inventory</Typography>
          <Button
            size="xs"
            text="Export"
            variant="ghost"
            icon="Download01Icon"
            onClick={handleExport}
          />{' '}
        </Row>{' '}
        <Row className="flex-col items-start gap-4 lg:flex-row">
          {' '}
          <CardWrapper className="w-full pb-0 lg:w-1/3">
            <Typography className="text-stone">Filters</Typography>
            <Accordion
              items={[
                {
                  title: 'Sort by Stock',
                  content: (
                    <Radio
                      reverse
                      name="sort"
                      value={filters.sort_order || ''}
                      onChange={(val) => dispatch(setOrder(val))}
                      options={[
                        { label: 'Low to High', value: 'asc' },
                        { label: 'High to Low', value: 'desc' },
                      ]}
                    />
                  ),
                },
                {
                  title: 'Item Label',
                  content: (
                    <Radio
                      reverse
                      name="item_label"
                      value={filters.item_label}
                      onChange={(val) => dispatch(setItemLabel(val))}
                      options={[
                        { label: 'Sport', value: 'sport' },
                        { label: 'Non-Sport', value: 'non-sport' },
                      ]}
                    />
                  ),
                },
                {
                  title: 'Item Type',
                  content: (
                    <Radio
                      reverse
                      name="consumable_type"
                      value={filters.consumable_type}
                      onChange={(val) => dispatch(setConsumableType(val))}
                      options={[
                        { label: 'Consumable', value: 'consumable' },
                        { label: 'Non-Consumable', value: 'non-consumable' },
                      ]}
                    />
                  ),
                },
                {
                  title: 'Sport',
                  content: (
                    <>
                      <SearchBar
                        className="mb-2"
                        placeholder="Search Sport"
                        noSearchIcon
                        value={sportInput}
                        onChange={handleSportSearch}
                      />
                      <Column className="max-h-40 overflow-auto">
                        {sports && sports.length > 0 ? (
                          <Radio
                            reverse
                            name="sport"
                            value={filters.sport_id?.toString() || ''}
                            onChange={(val) => dispatch(setSportId(val))}
                            options={sports.map((sport) => ({
                              label: sport.name,
                              value: sport.id.toString(),
                            }))}
                            className="pr-1"
                          />
                        ) : (
                          <Typography className="text-xs text-stone">No sport found</Typography>
                        )}
                      </Column>
                    </>
                  ),
                },
              ]}
            />
          </CardWrapper>
          <CardWrapper noShadow noBorder className="w-full p-0">
            <Row className="justify-start w-full gap-2 mb-3">
              <SearchBar
                className="w-full lg:flex-1"
                value={filters.category_name}
                onChange={(val) => {
                  dispatch(setCategoryName(val));
                }}
              />
            </Row>
            <ProductCodeTable />
          </CardWrapper>
        </Row>
      </CardWrapper>
    </Row>
  );
};
export default Filters;
