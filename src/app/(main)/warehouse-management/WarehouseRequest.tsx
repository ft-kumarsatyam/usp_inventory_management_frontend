'use client';
import {
  CardWrapper,
  Chip,
  NoContent,
  NotificationModal,
  Pagination,
  Table,
  Typography,
} from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getWarehouseRequest, setPage, setLimit } from '@/store/slices/getWarehouseRequestSlice';
import { updateWarehouseRequest } from '@/store/slices/updateWarehouseRequestSlice';
import { useEffect, useState } from 'react';
import WarehouseDetailsModal from './WarehouseDetailsModal';
type Warehouse = {
  id: number;
  code: string;
  warehouseName: string;
  inventoryManager?: string;
  district: string;
  capacity: string;
  address: string;
  is_status: boolean;
  action_type: string;
  status?: string;
  lat?: number;
  long?: number;
};

const WarehouseRequest = ({ triggerRefresh }: { triggerRefresh: () => Promise<void> }) => {
  const { user } = useAppSelector((state) => state.profile);
  const [viewUser, setViewUser] = useState<Warehouse | null>(null);
  const [warehouseShowModal, setWarehouseShowModal] = useState<boolean>(false);
  const dispatch = useAppDispatch();
  const { warehouseRequests, filters } = useAppSelector((state) => state.warehouseRequest);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [requestMessage, setRequestMessage] = useState<string>('');
  const [showConfirmationModal, setShowConfirmationModal] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<{
    id: number;
    status: 'approved' | 'rejected';
  } | null>(null);
  const columns: {
    header: string;
    accessor: keyof Warehouse;
    render?: (value: unknown, row: Warehouse) => React.ReactNode;
  }[] = [
    { header: 'Code', accessor: 'code' },
    { header: 'Warehouse Name', accessor: 'warehouseName' },
    { header: 'Inventory Manager', accessor: 'inventoryManager' },
    { header: 'District', accessor: 'district' },
    { header: 'Capacity', accessor: 'capacity' },
    {
      header: 'Status',
      accessor: 'is_status',
    },
    { header: 'Action Type', accessor: 'action_type' },
    ...(user?.category_id === 1 ? [{ header: 'Request Status', accessor: 'status' as const }] : []),
  ];

  const modalConfig: {
    type: 'approve' | 'delete';
    title: string;
    message: string;
    confirmText: string;
    icon: string;
  } =
    pendingAction?.status === 'rejected'
      ? {
          type: 'delete',
          title: 'Reject',
          message: 'Are you sure you want to reject this?',
          confirmText: 'Reject',
          icon: 'CancelCircleIcon',
        }
      : {
          type: 'approve',
          title: 'Approve?',
          message: 'Are you sure you want to approve this?',
          confirmText: 'Confirm',
          icon: 'CheckmarkCircle02Icon',
        };

  useEffect(() => {
    dispatch(getWarehouseRequest(filters));
  }, [dispatch, filters.page, filters.limit, filters]);

  const tableData = warehouseRequests?.data?.map((warehouse) => ({
    id: warehouse?.id,
    code: warehouse?.code,
    warehouseName: warehouse?.name,
    inventoryManager: warehouse?.assignedAdmins?.[0]?.Admin?.name ?? '-',
    address: warehouse?.address,
    lat: warehouse?.lat,
    long: warehouse?.long,
    district: warehouse.district.name,
    capacity: warehouse?.capacity ? `${warehouse?.capacity}m³` : '-',
    is_status: <Chip className="p-0.5" label={warehouse?.is_status ? 'Active' : 'Inactive'} />,
    action_type: (
      <Chip
        className="p-0.5"
        label={
          (warehouse?.action_type ?? '').charAt(0).toUpperCase() +
          (warehouse?.action_type ?? '').slice(1)
        }
      />
    ),
    status: (
      <Chip
        className="p-0.5"
        label={
          (warehouse?.status ?? '').charAt(0).toUpperCase() + (warehouse?.status ?? '').slice(1)
        }
      />
    ),
  })) as unknown as Warehouse[];

  const handleCancel = () => {
    setShowModal(false);
    setPendingAction(null);
  };

  const handleRequest = (id: number, status: 'approved' | 'rejected') => {
    setPendingAction({ id, status });
    setShowModal(true);
  };
  const handleView = (row: Warehouse) => {
    setViewUser(row);
    setWarehouseShowModal(true);
  };
  const handleConfirm = async () => {
    if (pendingAction) {
      try {
        const res = await dispatch(updateWarehouseRequest(pendingAction)).unwrap();
        if (user?.user_level === 2) {
          dispatch(getWarehouseRequest(filters));
        }
        setRequestMessage(res?.message || 'Request updated successfully');
        setShowModal(false);
        setShowConfirmationModal(true);
        triggerRefresh();
      } catch (error) {
        const apiMessage = (error as { message?: string })?.message || 'Something went wrong';
        setRequestMessage(apiMessage);
        setShowModal(false);
        setShowConfirmationModal(true);
      }
    }
  };

  return (
    <>
      {(user?.user_level === 2 || (user?.user_level === 3 && user?.category_id === 1)) && (
        <CardWrapper>
          <NotificationModal
            show={showModal}
            cancelText="Cancel"
            onClose={handleCancel}
            onCancel={handleCancel}
            onConfirm={handleConfirm}
            {...modalConfig}
          />
          <NotificationModal
            type="success"
            show={showConfirmationModal}
            onConfirm={() => setShowConfirmationModal(false)}
            onClose={() => setShowConfirmationModal(false)}
            onCancel={() => setShowConfirmationModal(false)}
            message={requestMessage}
          />
          {viewUser && (
            <WarehouseDetailsModal
              visible={warehouseShowModal}
              onClose={() => setWarehouseShowModal(false)}
              warehouse={{
                name: viewUser.warehouseName,
                code: viewUser.code,
                district: viewUser.district?.toString(),
                capacity: viewUser.capacity,
                assigned_inventory_manager: viewUser.inventoryManager
                  ? viewUser.inventoryManager
                  : 'N/A',
                address: viewUser.address,
                request_status: viewUser.action_type,
                lat: viewUser.lat ?? 0,
                long: viewUser.long ?? 0,
                status:
                  typeof viewUser.is_status === 'boolean'
                    ? viewUser.is_status
                      ? 'Active'
                      : 'Inactive'
                    : (viewUser.is_status as string),
              }}
            />
          )}
          <Typography variant="base" className="py-3">
            {user?.user_level === 2 ? 'Warehouse Approval Requests' : 'Warehouse Requests'}
          </Typography>
          {(warehouseRequests?.data?.length ?? 0) > 0 ? (
            <>
              <Table
                showActions
                columns={columns}
                data={tableData}
                onView={user?.user_level === 2 ? (row) => handleView(row) : undefined}
                onApprove={
                  user?.user_level === 2 ? (row) => handleRequest(row.id, 'approved') : undefined
                }
                onReject={
                  user?.user_level === 2 ? (row) => handleRequest(row.id, 'rejected') : undefined
                }
                onSelectionChange={(selected) => {
                  console.log('Selected Rows:', selected);
                }}
              />

              <Pagination
                className="mt-3.25"
                totalPages={warehouseRequests.total_pages}
                currentPage={filters.page}
                onPageChange={(page) => {
                  dispatch(setPage(page));
                }}
                onRecordsPerPageChange={(limit) => {
                  dispatch(setLimit(limit));
                }}
                recordsPerPage={warehouseRequests?.total_count}
              />
            </>
          ) : (
            <NoContent
              icon="WarehouseIcon"
              title="No Request found"
              subtitle="No warehouse requests found. You can ask the DSO to submit warehouse requests."
            />
          )}
        </CardWrapper>
      )}
    </>
  );
};

export default WarehouseRequest;
