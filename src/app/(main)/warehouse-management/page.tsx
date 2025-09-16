'use client';

import {
  Breadcrumb,
  Button,
  CardWrapper,
  Loader,
  NotificationModal,
  Row,
  SearchBar,
  Typography,
} from '@/components';
import StatCard, { StatCardProps } from '@/components/molecules/StatCard';
import * as _ from 'lodash';
import { WareHouseList } from './WarehouseTable';
import { AddWarehouseButton } from './AddWarehouseButton';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import api from '@/lib/api';
import DistrictsDropdown from './DistrictsDropdown';
import { warehouseFormSchemaFields } from '@/schemas/createWarehouse.schema';
// app/layout.tsx
// import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility';
// import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';
import { useAppSelector } from '@/store/hooks';
import WarehouseRequest from './WarehouseRequest';
import { exportWarehouse } from '@/services/warehouseService';

// const metadata = {
//   title: 'Super Admin Warehouse Management',
//   description: 'Monitor and manage warehouse operations, locations, and inventory flow.',
// };

type Warehouse = {
  id: number;
  code: string;
  warehouseName: string;
  inventoryManager: string;
  district: string;
  capacity: string;
  is_status: boolean;
  long: number;
  lat: number;
};

type WarehouseApiResponse = warehouseFormSchemaFields & {
  adminWarehouses?: {
    Admin?: {
      name: string;
    };
  }[];
  district: {
    id: string | number;
  };
};

type queryParams = {
  page: number;
  limit: number;
  search: string;
  district_id: number | undefined;
};

export default function Dashboard() {
  const [districtValue, setDistrictValue] = useState<number | string>('');
  const [multiDelteSuccessful, setMultiDeleteSuccessful] = useState<boolean>(false);
  const [multiDelteUnsuccessful, setMultiDeleteUnsuccessful] = useState<boolean>(false);
  const { user } = useAppSelector((state) => state.profile);

  const [queryParams, setQueryParams] = useState<queryParams>({
    page: 1,
    limit: 10,
    search: '',
    district_id: undefined,
  });
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const [warehouseData, setWarehouseData] = useState<Warehouse[]>([]);
  const [paginationDetails, setPaginationDetails] = useState<{
    currentPage: number;
    totalPage: number;
    totalWarehouse: number;
  }>({
    currentPage: 1,
    totalPage: 0,
    totalWarehouse: 0,
  });
  const [warehouseStats, setWarehouseStats] = useState<{
    totalWarehouses: number;
    activeWarehouses: number;
    inActiveWarehouses: number;
  }>({
    totalWarehouses: 0,
    activeWarehouses: 0,
    inActiveWarehouses: 0,
  });
  const [selectedWarehouseIds, setSelectedWarehouseIds] = useState<number[]>([]);
  const [deleteMultiWarehouseConfirmation, setDeleteMultiWarehouseConfirmation] =
    useState<boolean>(false);

  const stats: StatCardProps[] = [
    {
      label: 'Total Warehouses',
      value: warehouseStats.totalWarehouses,
      color: 'indigo',
      icon: 'WarehouseIcon',
    },
    {
      label: 'Total Active Warehouses',
      value: warehouseStats.activeWarehouses,
      color: 'emerald',
      icon: 'WarehouseIcon',
    },
    {
      label: 'Total Inactive Warehouses',
      value: warehouseStats.inActiveWarehouses,
      color: 'flame',
      icon: 'WarehouseIcon',
    },
  ];

  const setSearchQuery = (e: React.ChangeEvent<HTMLInputElement> | string) => {
    const value = typeof e === 'string' ? e : e.target?.value || '';
    setQueryParams((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const setPaginationDetailFn = useCallback(
    ({ total_pages, total }: { total_pages: number; total: number }) => {
      setPaginationDetails((prev) => ({
        ...prev,
        totalPage: total_pages,
        totalWarehouse: total,
      }));
    },
    []
  );

  const fetchWarehouseList = useCallback(async () => {
    try {
      const params = new URLSearchParams();

      if (queryParams.search?.trim()) {
        params.append('search', queryParams.search.trim());
      }

      if (queryParams.page !== undefined && queryParams.page !== null) {
        params.append('page', String(queryParams.page));
      }

      if (queryParams.limit !== undefined && queryParams.limit !== null) {
        params.append('limit', String(queryParams.limit));
      }

      if (
        queryParams.district_id !== undefined &&
        queryParams.district_id !== null &&
        queryParams.district_id !== 0
      ) {
        params.append('district_id', String(queryParams.district_id));
      }

      const { data } = await api.get(`/warehouse?${params.toString()}`);

      setPaginationDetailFn(data.data);

      const tableData = data?.data?.data;

      setWarehouseData(() => {
        return tableData.map((d: WarehouseApiResponse) => ({
          id: d.id,
          code: d.code,
          warehouseName: d.name,
          inventoryManager: d?.adminWarehouses?.[0]?.Admin?.name,
          district: d?.district.id,
          capacity: d.capacity,
          address: d.address,
          is_status: d.is_status,
          lat: d.lat,
          long: d.long,
        }));
      });
    } catch (error) {
      console.error('error: ', error);
    }
  }, [queryParams, setPaginationDetailFn]);

  const debouncedFetchWarehouseList = useMemo(() => {
    return _.debounce(() => {
      fetchWarehouseList();
    }, 500);
  }, [fetchWarehouseList]);
  const handleMultipleUserDelete = async (selectedWarehouseIds: number[]) => {
    try {
      if (selectedWarehouseIds) {
        const { data } = await api.delete('/warehouse/bulk/', {
          data: { ids: selectedWarehouseIds },
        });
        if (data) {
          fetchWarehouseList();
          fetchWarehouseStats();
          setDeleteMultiWarehouseConfirmation(false);
          setMultiDeleteSuccessful(true);
        }
      }
    } catch (e) {
      setDeleteMultiWarehouseConfirmation(false);
      setMultiDeleteUnsuccessful(true);
      console.error(e);
    }
  };
  const fetchWarehouseStats = useCallback(async () => {
    try {
      const { data } = await api.get('/warehouse/stats');
      setWarehouseStats((prev) => ({
        ...prev,
        totalWarehouses: data.data.total,
        activeWarehouses: data.data.active,
        inActiveWarehouses: data.data.inactive,
      }));
    } catch (e) {
      console.error(e);
    }
  }, [setWarehouseStats]);
  const handleExport = async () => {
    try {
      const ids =
        selectedWarehouseIds.length > 0
          ? selectedWarehouseIds.map((row) => row).join(',')
          : undefined;
      const res = await exportWarehouse({
        search: queryParams?.search,
        district_id: String(queryParams?.district_id),
        ids,
      });
      const blob = new Blob([res], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'warehouse_export.csv');
      document.body.appendChild(link);
      link.click();
      document.body.appendChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export failed', e);
    }
  };

  useEffect(() => {
    debouncedFetchWarehouseList();

    return () => {
      debouncedFetchWarehouseList.cancel();
    };
  }, [queryParams, debouncedFetchWarehouseList]);

  useEffect(() => {
    setQueryParams((prev) => ({ ...prev, district_id: Number(districtValue) ?? 0, page: 1 }));
  }, [districtValue]);

  useEffect(() => {
    fetchWarehouseStats();
  }, [fetchWarehouseStats]);

  // This runs only once on mount. `fetchWarehouseList` is stable via useCallback
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsInitialLoading(true);
      await fetchWarehouseList();
      setIsInitialLoading(false);
    };

    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    //  {/* Warehouse Management Inventory */}
    <>
      <Breadcrumb />
      <Typography weight="medium" className="my-3" variant="xl">
        Warehouse Management
      </Typography>
      <Row className="flex justify-start w-full gap-2 mb-4 overflow-x-auto whitespace-nowrap scroll-hide">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </Row>
      <Row className="flex-wrap items-start gap-3 my-5 md:flex-nowrap">
        {/* Warehouse List Inventory */}
        <CardWrapper className="w-full">
          {isInitialLoading ? (
            <Row className="justify-center min-h-80">
              <Loader />
            </Row>
          ) : (
            <>
              <Row className="flex-col items-start mb-3 md:flex-row md:items-center">
                <Typography weight="medium" variant="base">
                  Warehouse List
                </Typography>
                <Row className="gap-2">
                  {(user?.category_id === 1 || user?.user_level === 2) && (
                    <AddWarehouseButton
                      triggerRefresh={async () => {
                        fetchWarehouseList();
                        fetchWarehouseStats();
                      }}
                    />
                  )}
                  {/* Export button */}
                  {warehouseData.length > 0 && (
                    <Button
                      size="xs"
                      text="Export"
                      variant="ghost"
                      icon="Download01Icon"
                      onClick={handleExport}
                    />
                  )}

                  {selectedWarehouseIds.length > 1 &&
                    (user?.category_id === 1 || user?.user_level === 2) && (
                      <Button
                        size="xs"
                        variant="ghost"
                        icon="Delete03Icon"
                        iconClassName="m-0"
                        disabled={selectedWarehouseIds.length <= 1}
                        className={
                          'text-alert border border-alert bg-alert/10 p-2 hover:bg-alert/20'
                        }
                        onClick={() => {
                          setDeleteMultiWarehouseConfirmation((prev) => !prev);
                        }}
                      />
                    )}
                </Row>
              </Row>
              <Row className="justify-start w-full gap-2 mb-3">
                <SearchBar
                  placeholder={`${user?.user_level === 2 ? 'Search, Code, Warehouse name, District...' : 'Search'}`}
                  value={queryParams.search}
                  onChange={(e: string) => setSearchQuery(e)}
                  onSearch={(e: string) => setSearchQuery(e)}
                  className="w-full lg:flex-1"
                />
                {user?.user_level === 2 && (
                  <DistrictsDropdown
                    districtValue={districtValue}
                    setDistrictValue={setDistrictValue}
                  />
                )}
              </Row>
              <WareHouseList
                warehouseData={warehouseData ?? []}
                triggerRefresh={async () => {
                  fetchWarehouseList();
                  fetchWarehouseStats();
                }}
                paginationDetails={paginationDetails}
                queryParams={queryParams}
                setQueryParams={setQueryParams}
                setSelectedWarehouseIds={setSelectedWarehouseIds}
                selectedWarehouseIds={selectedWarehouseIds}
              />
            </>
          )}
          <NotificationModal
            show={deleteMultiWarehouseConfirmation}
            onClose={() => setDeleteMultiWarehouseConfirmation(false)}
            type="delete"
            title="Multi Delete"
            message="Are you sure you want to multi delete"
            onConfirm={() => handleMultipleUserDelete(selectedWarehouseIds)}
            onCancel={() => setDeleteMultiWarehouseConfirmation(false)}
          />
          <NotificationModal
            show={multiDelteSuccessful}
            title="Multi Successful"
            type="success"
            onClose={() => setMultiDeleteSuccessful(false)}
          />

          <NotificationModal
            show={multiDelteUnsuccessful}
            title="Multi Unsuccessful"
            type="wrong"
            onClose={() => setMultiDeleteUnsuccessful(false)}
          />
        </CardWrapper>
      </Row>

      <WarehouseRequest
        triggerRefresh={async () => {
          fetchWarehouseList();
          fetchWarehouseStats();
        }}
      />
    </>
  );
}
