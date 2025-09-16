'use client';

import { useEffect, useMemo, useState } from 'react';
import debounce from 'lodash/debounce';
import { getSports } from '@/store/slices/sportsSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Accordion, Button, Column, Radio, Row, SearchBar, Typography } from '@/components';
import {
  setSelectItemLabel,
  setSelectConsumableType,
  setSelectSportId,
  resetFilters,
  setSelectCategory,
} from '@/store/slices/productSlice';

export default function FilterPanel() {
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.getProducts);
  const { data: sports } = useAppSelector((state) => state.sports);
  const { data } = useAppSelector((state) => state.fetchCategoryTree);
  const [sportSearchTerm, setSportSearchTerm] = useState<string>('');

  useEffect(() => {
    const trimmed = sportSearchTerm.trim().toLowerCase();
    if (trimmed) {
      dispatch(getSports({ name: trimmed }));
    } else {
      dispatch(getSports());
    }
  }, [dispatch, sportSearchTerm]);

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

  const hasActiveFilters = useMemo(() => {
    return Object.entries(filters)
      .filter(([key]) => key !== 'selectDistrict')
      .some(([, val]) => Boolean(val));
  }, [filters]);

  return (
    <>
      <Row>
        <Typography className="text-stone">Filters</Typography>
        {hasActiveFilters && (
          <Button
            text="Clear All"
            className="bg-white text-secondary hover:bg-white p-0 underline"
            onClick={() => dispatch(resetFilters())}
          />
        )}
      </Row>
      <Accordion
        items={[
          {
            title: 'Category',
            content: (
              <Column className="max-h-40 overflow-auto">
                {data?.data && data.data.length > 0 ? (
                  <Radio
                    reverse
                    name="category"
                    value={filters.categoryId?.toString() || ''}
                    onChange={(val) => dispatch(setSelectCategory(val))}
                    options={data.data.map((cat) => ({
                      label: cat.category_name,
                      value: cat.id.toString(),
                    }))}
                  />
                ) : (
                  <p className="text-sm text-stone">No category found</p>
                )}
              </Column>
            ),
          },
          {
            title: 'Item Label',
            content: (
              <Radio
                reverse
                name="item_label"
                value={filters.itemLabel}
                onChange={(val) => dispatch(setSelectItemLabel(val))}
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
                value={filters.consumableType}
                onChange={(val) => dispatch(setSelectConsumableType(val))}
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
                      value={filters.sportId?.toString() || ''}
                      onChange={(val) => dispatch(setSelectSportId(val))}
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
    </>
  );
}
