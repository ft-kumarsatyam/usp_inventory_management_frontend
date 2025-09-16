'use client';

import { useEffect, useMemo, useState } from 'react';
import { Accordion, Button, Column, Radio, Row, SearchBar, Typography } from '@/components';
import { getSports } from '@/store/slices/sportsSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { FetchSubCategoriesWithCountParams } from '@/types/DSO/inventory';
import { getWarehouse } from '@/store/slices/getWarehouseSlice';
import { getDistricts } from '@/store/slices/getDistrictSlice';
import debounce from 'lodash/debounce';

type FilterPanelProps = {
  filterValues: FetchSubCategoriesWithCountParams;
  onChange: (values: FetchSubCategoriesWithCountParams) => void;
  onClearAll: () => void;
};

export default function FilterPanel({ filterValues, onChange, onClearAll }: FilterPanelProps) {
  const dispatch = useAppDispatch();
  const { data: sports } = useAppSelector((state) => state.sports);
  const hasActiveFilters = Object.values(filterValues).some(
    (val) => val !== '' && val !== undefined && val !== null
  );
  const { warehouses } = useAppSelector((state) => state.warehouse);
  const { districts } = useAppSelector((state) => state.districts);
  const { user } = useAppSelector((state) => state.profile);
  const [sportSearchTerm, setSportSearchTerm] = useState<string>('');
  const [districtSearchTerm, setDistrictSearchTerm] = useState<string>('');
  const [warehouseSearchTerm, setwarehouseSearchTerm] = useState<string>('');

  const handleChange = (key: keyof FetchSubCategoriesWithCountParams, value: string) => {
    onChange({ ...filterValues, [key]: value });
  };

  // serach for sport
  const debouncedSportSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSportSearchTerm(value.toLowerCase());
      }, 300),
    []
  );

  const handleSportSearch = (value: string) => {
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

  // serach for district
  const debouncedDistrictSearch = useMemo(
    () =>
      debounce((value: string) => {
        setDistrictSearchTerm(value.toLowerCase());
      }, 300),
    []
  );

  const handleDistrictSearch = (value: string) => {
    debouncedDistrictSearch(value);
  };

  useEffect(() => {
    const trimmed = districtSearchTerm.trim().toLowerCase();
    if (user?.user_level === 2) {
      dispatch(getDistricts(trimmed));
    }
  }, [dispatch, districtSearchTerm, user?.user_level]);

  // serach for warehouse
  useEffect(() => {
    const trimmed = warehouseSearchTerm.trim().toLowerCase();
    if (user?.user_level !== 2) {
      dispatch(getWarehouse({ search: trimmed }));
    }
  }, [dispatch, warehouseSearchTerm, user?.user_level]);

  const debouncedWarehouseSearch = useMemo(
    () =>
      debounce((value: string) => {
        setwarehouseSearchTerm(value.toLowerCase());
      }, 300),
    []
  );

  const handleWarehouseSearch = (value: string) => {
    debouncedWarehouseSearch(value);
  };

  useEffect(() => {
    return () => {
      debouncedSportSearch.cancel();
      debouncedDistrictSearch.cancel();
      debouncedWarehouseSearch.cancel();
    };
  }, [debouncedSportSearch, debouncedDistrictSearch, debouncedWarehouseSearch]);

  return (
    <>
      <Row>
        <Typography className="text-stone">Filters</Typography>
        {hasActiveFilters && (
          <Button
            text="Clear All"
            className="bg-white text-secondary hover:bg-white p-0 underline"
            onClick={onClearAll}
          />
        )}
      </Row>
      <Accordion
        items={
          [
            // {
            //   title: 'Sort by Stock',
            //   content: (
            //     <Radio
            //       reverse
            //       name="sort"
            //       value={filterValues.sort_order || ''}
            //       onChange={(val) => handleChange('sort_order', val)}
            //       options={[
            //         { label: 'Low to High', value: 'asc' },
            //         { label: 'High to Low', value: 'desc' },
            //       ]}
            //     />
            //   ),
            // },
            user?.user_level === 2 && {
              title: 'District',
              content: (
                <>
                  <SearchBar
                    className="mb-2"
                    placeholder="Search District"
                    noSearchIcon
                    value={districtSearchTerm}
                    onChange={handleDistrictSearch}
                  />
                  <Column className="max-h-40 overflow-auto">
                    {districts && districts.length > 0 ? (
                      <Radio
                        reverse
                        name="district"
                        value={filterValues.district_id?.toString() || ''}
                        onChange={(val) => handleChange('district_id', val)}
                        options={districts.map((district) => ({
                          label: district.name,
                          value: district.id.toString(),
                        }))}
                        className="pr-1"
                      />
                    ) : (
                      <Typography className="text-xs text-stone">No district found</Typography>
                    )}
                  </Column>
                </>
              ),
            },
            {
              title: 'Item Label',
              content: (
                <Radio
                  reverse
                  name="item_label"
                  value={filterValues.item_label || ''}
                  onChange={(val) => handleChange('item_label', val)}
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
                  value={filterValues.consumable_type || ''}
                  onChange={(val) => handleChange('consumable_type', val)}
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
                    value={sportSearchTerm}
                    onChange={handleSportSearch}
                  />
                  <Column className="max-h-40 overflow-auto">
                    {sports && sports.length > 0 ? (
                      <Radio
                        reverse
                        name="sport"
                        value={filterValues.sport_id?.toString() || ''}
                        onChange={(val) => handleChange('sport_id', val)}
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
            user?.user_level !== 2 && {
              title: 'Warehouse',
              content: (
                <>
                  <SearchBar
                    className="mb-2"
                    placeholder="Search Warehouse"
                    noSearchIcon
                    value={warehouseSearchTerm}
                    onChange={handleWarehouseSearch}
                  />
                  <Column className="max-h-40 overflow-auto">
                    {warehouses && warehouses.length > 0 ? (
                      <Radio
                        reverse
                        name="warehouse"
                        value={filterValues.warehouse_code || ''}
                        onChange={(val) => handleChange('warehouse_code', val)}
                        options={warehouses.map((warehouse) => ({
                          label: warehouse.name,
                          value: warehouse.code,
                        }))}
                        className="pr-1"
                      />
                    ) : (
                      <Typography className="text-xs text-stone">No warehouse found</Typography>
                    )}
                  </Column>
                </>
              ),
            },
          ].filter(Boolean) as { title: string; content: React.ReactNode }[]
        }
      />
    </>
  );
}
