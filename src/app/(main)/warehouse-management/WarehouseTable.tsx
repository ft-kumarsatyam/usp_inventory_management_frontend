'use client';
import { NoContent, NotificationModal, Pagination, Table, Chip } from '@/components';
import WarehouseFormModal from './WarehouseFormModal';
import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { UserGetDataResponse } from '@/types/user';
import { fetchInventoryManager } from '@/services/inventoryManagerService';
import api from '@/lib/api';
import { warehouseFormSchemaFields } from '@/schemas/createWarehouse.schema';
import { isEqual } from 'lodash';
import { AxiosError } from 'axios';
import { useRouter } from 'next/navigation';
import { getWarehouseRequest } from '@/store/slices/getWarehouseRequestSlice';
type Warehouse = {
  id: number;
  code: string;
  warehouseName: string;
  inventoryManager?: string;
  district: string;
  capacity: string;
  is_status: boolean;
  address?: string;
  lat?: number;
  long?: number;
};
type QueryParams = {
  page: number;
  limit: number;
  search: string;
  district_id: number | undefined;
};
type Status = {
  status: boolean;
  message?: string;
};
export const WareHouseList = ({
  warehouseData,
  triggerRefresh,
  paginationDetails,
  queryParams,
  setQueryParams,
  setSelectedWarehouseIds,
  selectedWarehouseIds,
}: {
  warehouseData: Warehouse[];
  triggerRefresh: () => Promise<void>;
  paginationDetails: { totalPage: number; totalWarehouse: number };
  queryParams: QueryParams;
  setQueryParams: React.Dispatch<React.SetStateAction<QueryParams>>;
  setSelectedWarehouseIds: React.Dispatch<React.SetStateAction<number[]>>;
  selectedWarehouseIds: number[];
}) => {
  type Warehouse = {
    id: number;
    assigned_to_inventory_manager?: number[] | undefined;
    code: string;
    warehouseName: string;
    inventoryManager?: string;
    district: string;
    district_id?: string;
    capacity: string;
    address?: string;
    is_status: boolean;
    status_display?: boolean;
    lat?: number;
    long?: number;
  };
  const { user } = useAppSelector((state) => state.profile);

  const baseColumns: { header: string; accessor: keyof Warehouse }[] = [
    { header: 'Code', accessor: 'code' },
    { header: 'Warehouse Name', accessor: 'warehouseName' },
    { header: 'Inventory Manager', accessor: 'inventoryManager' },
    { header: 'District', accessor: 'district_id' },
    { header: 'Capacity', accessor: 'capacity' },
    { header: 'Status', accessor: 'status_display' },
  ];
  const columns = baseColumns.filter((col) => {
    if (user?.user_level !== 2 && col.accessor === 'district_id') {
      return false;
    }
    return true;
  });

  const [modalVisible, setModalVisible] = useState(false);
  // const [editData, setEditData] = useState<Partial<UserFormFields> | undefined>();
  const [editData, setEditData] = useState<Partial<warehouseFormSchemaFields> | undefined>();

  const [, setInventoryManagerList] = useState<UserGetDataResponse[]>([]);
  // const dispatch = useAppDispatch();
  const { districts } = useAppSelector((state) => state.districts);
  const [error, setError] = useState<string | null>(null);
  const [isdeleteSuccessfulToast, setIsDeleteSuccessfulToast] = useState<boolean>(false);
  const [isdeleteUnsuccessfulToast, setIsDeleteUnsuccessfulToast] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<Warehouse>();
  const [isUpdateSuccessful, setIsUpdateSuccessful] = useState<Status>({
    status: false,
    message: '',
  });
  const [isUnsuccessful, setIsUnsuccessful] = useState<Status>({ status: false, message: '' });
  const [deleteSuccess, setDeleteSuccess] = useState<boolean>(false);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.warehouseRequest);
  const editMessage =
    user?.user_level === 2
      ? 'Warehouse edited successfully'
      : 'Warehouse edit request sent successfully.';

  const handleEdit = async (row: Warehouse) => {
    try {
      const { data } = await fetchInventoryManager(user);
      if (Array.isArray(data.data)) {
        const updatedList = data.data;
        setInventoryManagerList(updatedList);

        const assigned_to_inventory_manager = updatedList
          .filter((manager: UserGetDataResponse) =>
            manager.adminWarehouses?.some(
              (aw: { warehouseId: number }) => aw.warehouseId === row.id
            )
          )
          .map((manager: { id: number }) => manager.id);

        const formattedRow: Partial<warehouseFormSchemaFields> = {
          id: row.id,
          name: row.warehouseName,
          capacity: row.capacity?.replace(/m³|-/g, '').trim(),
          assigned_to_inventory_manager,
          district_id: districts.find((d) => d.id.toString() == row.district)?.id.toString(),
          address: row.address,
          is_status: row.is_status,
          lat: row.lat,
          long: row.long,
          code: row.code,
        };

        setEditData(formattedRow);
        setModalVisible(true);
      }
    } catch (e) {
      console.error('Failed to fetch inventory managers:', e);
      setError('Failed to fetch inventory managers');
    }
  };

  const handleSubmit = () => {
    // Send update API request here
    triggerRefresh();
    setModalVisible(false);
  };

  const handleDelete = async (row: Warehouse) => {
    try {
      if (row) {
        const { data } = await api.delete(`/warehouse/${row.id}`);
        if (data) {
          setIsDeleteSuccessfulToast(false);
          triggerRefresh();
          setDeleteSuccess(true);
        }
        dispatch(getWarehouseRequest(filters));
      }
    } catch (e) {
      console.error(e);
      setIsDeleteUnsuccessfulToast(true);
    }
  };

  useEffect(() => {
    if (user?.category_id !== 2) {
      const loadInventoryManagers = async () => {
        try {
          const { data } = await fetchInventoryManager(user);

          if (Array.isArray(data.data)) {
            setInventoryManagerList(data.data);
          } else if (Array.isArray(data.data)) {
            setInventoryManagerList(data.data);
          }
        } catch (e) {
          setError('Failed to fetch inventory managers');
          console.error('e', error, e);
        }
      };

      loadInventoryManagers();
    }
  }, [error, user?.category_id, user]);
  //
  const tableData = warehouseData?.map((user) => ({
    ...user,
    inventoryManager: !user.inventoryManager ? '-' : user.inventoryManager,
    capacity: !user.capacity ? '-' : user.capacity?.concat('', 'm³'),
    district_id: districts?.find((d) => d.id === parseInt(user.district))?.name || 'Unknown',
    status_display: <Chip className="p-0.5" label={user?.is_status ? 'Active' : 'Inactive'} />,
  })) as unknown as Warehouse[];

  const editWarehouse = useCallback(
    async (payload: warehouseFormSchemaFields) => {
      const warehouse_id: number = Number(payload.id);
      delete payload.id;
      try {
        const { data } = await api.put(`/warehouse/${warehouse_id}`, payload);
        if (!data) setIsUnsuccessful((val) => ({ ...val, status: false, message: data.message }));
        triggerRefresh();
        setIsUpdateSuccessful((val) => ({ ...val, status: true, message: data.message }));
        setModalVisible(false);
      } catch (e) {
        const err = e as AxiosError<{ error: string; field?: string }>;
        console.error(e);
        setIsUnsuccessful((val) => ({
          ...val,
          status: true,
          message: err?.response?.data?.error || 'Something went wrong',
        }));
      }
    },
    [triggerRefresh]
  );

  return (
    <>
      {warehouseData.length > 0 ? (
        <Table
          showActions
          withCheckbox
          columns={columns}
          data={tableData}
          onView={(row: Warehouse) =>
            router.push(`/warehouse-management/${row.code}?warehouseId=${row.id}`)
          }
          onEdit={user?.category_id === 1 || user?.user_level === 2 ? handleEdit : undefined}
          onDelete={
            user?.category_id === 1 || user?.user_level === 2
              ? (data) => {
                  setSelectedRow(data);
                  setIsDeleteSuccessfulToast(true);
                }
              : undefined
          }
          onSelectionChange={(selected) => {
            const selectedIds = selected.map((row) => row.id);
            if (!isEqual(selectedWarehouseIds, selectedIds)) {
              setSelectedWarehouseIds(selectedIds);
            }
          }}
        />
      ) : (
        <NoContent
          icon="WarehouseIcon"
          title="No warehouse found"
          subtitle="No warehouse match the current filters. You can adjust the filters"
        />
      )}
      {warehouseData.length > 0 && paginationDetails.totalPage && (
        <Pagination
          className="mt-3.25"
          totalPages={paginationDetails.totalPage}
          currentPage={queryParams.page}
          onPageChange={(page) => setQueryParams((prev) => ({ ...prev, page }))}
          onRecordsPerPageChange={(limit) =>
            setQueryParams((prev) => ({
              ...prev,
              limit,
              page: 1,
            }))
          }
          recordsPerPage={paginationDetails.totalWarehouse}
        />
      )}
      <WarehouseFormModal
        mode="edit"
        visible={modalVisible}
        initialValues={editData}
        onClose={() => setModalVisible(false)}
        onSubmit={() => handleSubmit}
        triggerRefresh={triggerRefresh}
        editWarehouse={editWarehouse}
      />

      <NotificationModal
        show={isdeleteSuccessfulToast}
        type="delete"
        title="Delete"
        onClose={() => setIsDeleteSuccessfulToast(false)}
        onConfirm={() => selectedRow && handleDelete(selectedRow)}
        onCancel={() => setIsDeleteSuccessfulToast(false)}
      />
      <NotificationModal show={isdeleteUnsuccessfulToast} type="wrong" />
      <NotificationModal
        show={isUpdateSuccessful.status}
        type="success"
        message={editMessage}
        onClose={() => {
          setIsUpdateSuccessful({ status: false });
        }}
      />
      <NotificationModal
        show={isUnsuccessful.status}
        message={isUnsuccessful.message}
        type="wrong"
      />
      <NotificationModal
        show={deleteSuccess}
        type="success"
        message="Warehouse deleted successfully"
        onClose={() => {
          setDeleteSuccess(false);
        }}
      />
    </>
  );
};
