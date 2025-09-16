'use client';
import { useEffect, useState } from 'react';
import {
  Chip,
  Loader,
  NoContent,
  NotificationModal,
  Pagination,
  Row,
  Table,
  Typography,
} from '@/components';
import {
  getRequestUsers,
  setUserRequestLimit,
  setUserRequestPage,
} from '@/store/slices/getUserRequestUserSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import UserDetailsModal from './UserDetailsModal';
import { updateUserRequest } from '@/store/slices/updateUserRequestSlice';
import { UserGetDataResponse } from '@/types/user';
import { getUsers } from '@/store/slices/getUserSlice';

const UserApprovalTable = () => {
  const dispatch = useAppDispatch();
  const [viewUser, setViewUser] = useState<UserGetDataResponse | null>(null);
  const [showUserDeatils, setShowUserDeatils] = useState<boolean>(false);
  const { user } = useAppSelector((state) => state.profile);
  const { districts } = useAppSelector((state) => state.districts);
  const { requestUsers, requestUserlimit, requestUserpage, userRequestFetched } = useAppSelector(
    (state) => state.requestUsers
  );
  const [showModal, setShowModal] = useState<boolean>(false);
  const [requestMessage, setRequestMessage] = useState<string>('');
  const [showConfirmationModal, setShowConfirmationModal] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<{
    id: number;
    status: 'approved' | 'rejected';
  } | null>(null);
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
          title: 'Reject?',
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

  const columns: {
    header: string;
    accessor: keyof UserGetDataResponse;
    render?: (value: unknown, row: UserGetDataResponse) => React.ReactNode;
  }[] = [
    { header: 'Name', accessor: 'name' },
    ...(user?.user_level === 2
      ? [
          { header: 'District', accessor: 'district_id' as const },
          { header: 'Role', accessor: 'category_id' as const },
        ]
      : []),
    { header: 'Email', accessor: 'email' },
    { header: 'Phone no.', accessor: 'phone' },
    {
      header: 'Action Type',
      accessor: 'action_type',
      render: (value: unknown) => {
        const str = String(value ?? '');
        const label = str.charAt(0).toUpperCase() + str.slice(1);
        return <Chip className="px-2 py-0.5 text-xs" label={label} />;
      },
    },
    ...(user?.category_id === 1
      ? [
          {
            header: 'Request Status',
            accessor: 'status' as const,
            render: (value: unknown) => {
              const str = String(value ?? '');
              const label = str.charAt(0).toUpperCase() + str.slice(1);
              return <Chip className="px-2 py-0.5 text-xs" label={label} />;
            },
          },
        ]
      : []),
  ];

  useEffect(() => {
    dispatch(getRequestUsers({ page: requestUserpage, limit: requestUserlimit }));
  }, [dispatch, requestUserlimit, requestUserpage]);

  const tableData = requestUsers.data?.map((user) => ({
    ...user,
    district_id: districts.find((d) => d.id === user.district_id)?.name || 'Unknown',
    category_id: user.category_id === 2 ? 'Inventory Manager' : ' ',
  }));

  const handleView = (row: UserGetDataResponse) => {
    setViewUser(row);
    setShowUserDeatils(true);
  };

  const handleRequest = (id: number, status: 'approved' | 'rejected') => {
    setPendingAction({ id, status });
    setShowModal(true);
  };

  const handleConfirm = async () => {
    if (pendingAction) {
      try {
        const res = await dispatch(updateUserRequest(pendingAction)).unwrap();
        if (pendingAction.status === 'approved') {
          dispatch(getUsers({ page: 1, limit: 10 }));
        }
        dispatch(getRequestUsers({ page: requestUserpage, limit: requestUserlimit }));
        setRequestMessage(res?.message || 'Request updated successfully');
        setShowConfirmationModal(true);
      } catch (error) {
        const apiMessage = (error as { message?: string })?.message || 'Something went wrong';
        setRequestMessage(apiMessage);
        setShowConfirmationModal(true);
      }
    }
    setShowModal(false);
    setPendingAction(null);
  };

  const handleCancel = () => {
    setShowModal(false);
    setPendingAction(null);
  };

  return (
    <>
      <Typography variant="base">
        {user?.user_level === 2 ? 'User Approval Requests' : 'User Requests'}
      </Typography>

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

      <UserDetailsModal
        type="Inventory Manager"
        visible={showUserDeatils}
        onClose={() => setShowUserDeatils(false)}
        user={{
          name: viewUser?.name ?? '',
          role: viewUser?.category_id ?? '',
          district: viewUser?.district_id ?? '',
          email: viewUser?.email ?? '',
          phoneNo: viewUser?.phone ?? '',
          password: viewUser?.password_hash ?? '',
          warehouse: viewUser?.adminWarehouseRequest?.length
            ? viewUser.adminWarehouseRequest.map((item) => item.warehouseRequest.code).join(', ')
            : 'Not Assigned',
          actionType: viewUser?.action_type ?? '',
        }}
      />

      {!userRequestFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : (
        <Table
          showActions
          columns={columns}
          data={tableData}
          onView={user?.user_level === 2 ? (row) => handleView(row) : undefined}
          onApprove={
            user?.user_level === 2 ? (row) => handleRequest(row.id, 'approved') : undefined
          }
          onReject={user?.user_level === 2 ? (row) => handleRequest(row.id, 'rejected') : undefined}
          onSelectionChange={(selected) => {
            console.log('Selected Rows:', selected);
          }}
        />
      )}

      {userRequestFetched && !tableData?.length && (
        <NoContent
          icon="UserQuestion01Icon"
          title="No User Request found"
          subtitle="There are no user request from any DSO at the moment."
        />
      )}

      <Pagination
        totalPages={requestUsers.total_pages}
        currentPage={requestUsers.current_page}
        onPageChange={(page) => dispatch(setUserRequestPage(page))}
        onRecordsPerPageChange={(limit) => dispatch(setUserRequestLimit(limit))}
        recordsPerPage={requestUsers?.total}
      />
    </>
  );
};

export default UserApprovalTable;
