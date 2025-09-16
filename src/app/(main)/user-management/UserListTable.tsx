'use client';

import { useEffect, useState } from 'react';
import {
  Button,
  Dropdown,
  Row,
  SearchBar,
  Table,
  Typography,
  Pagination,
  NotificationModal,
  NoContent,
  Loader,
} from '@/components';
import {
  getUsers,
  setSearchQuery,
  setSelectDistrict,
  setSelectRole,
  setPage,
  setLimit,
} from '@/store/slices/getUserSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { UserGetDataResponse } from '@/types/user';
import { getDistricts } from '@/store/slices/getDistrictSlice';
import { getWarehouse } from '@/store/slices/getWarehouseSlice';
import { deleteUsers } from '@/store/slices/deleteUserSlice';
import UserDetailsModal from './UserDetailsModal';
import CreateUpdateUser from './CreateUpdateUser';
import { UserFormFields } from '@/schemas';
import { decrypt } from '@/lib/decrypt';
import isEqual from 'lodash/isEqual';
import { exportUsers } from '@/services/userService';
import { getRequestUsers } from '@/store/slices/getUserRequestUserSlice';

// Debounce hook
const useDebounce = (value: string, delay: number = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

const UserListTable = () => {
  const dispatch = useAppDispatch();
  const { users, filters, userFetched } = useAppSelector((state) => state.users);
  const { loading: warehouseLoading, fetched: warehouseFetched } = useAppSelector(
    (state) => state.warehouse
  );
  const {
    districts,
    loading: districtsLoading,
    fetched: districtsFetched,
  } = useAppSelector((state) => state.districts);
  const debouncedSearch = useDebounce(filters.searchQuery, 500);
  const [editVisible, setEditVisible] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<Partial<UserFormFields>>({});
  const [viewUser, setViewUser] = useState<UserGetDataResponse | null>(null);
  const [showUserDeatils, setShowUserDeatils] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<UserGetDataResponse | null>(null);
  const [editType, setEditType] = useState<'DSO' | 'Inventory Manager'>('Inventory Manager');
  const [deleteUserConfirmation, setDeleteUserConfirmation] = useState<boolean>(false);
  const [deleteMultiUserConfirmation, setDeleteMultiUserConfirmation] = useState<boolean>(false);
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [deletedUser, setDeletedUser] = useState<UserGetDataResponse | null>(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const { user } = useAppSelector((state) => state.profile);

  const baseColumns: { header: string; accessor: keyof UserGetDataResponse }[] = [
    { header: 'Name', accessor: 'name' },
    { header: 'District', accessor: 'district_id' },
    { header: 'Role', accessor: 'category_id' },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone no.', accessor: 'phone' },
  ];

  const columns = baseColumns.filter((col) => {
    if (
      user?.user_level !== 2 &&
      (col.accessor === 'district_id' || col.accessor === 'category_id')
    ) {
      return false;
    }
    return true;
  });

  useEffect(() => {
    if (!warehouseFetched && !warehouseLoading && user?.category_id === 1) dispatch(getWarehouse());
    if (!districtsFetched && !districtsLoading && user?.user_level === 2) dispatch(getDistricts());
  }, [
    warehouseFetched,
    warehouseLoading,
    dispatch,
    districtsFetched,
    districtsLoading,
    user?.user_level,
    user?.category_id,
  ]);

  useEffect(() => {
    dispatch(
      getUsers({
        page: filters.page,
        limit: filters.limit,
        district_id: filters.selectDistrict ? Number(filters.selectDistrict) : undefined,
        category_id:
          filters.selectRole === 'DSO'
            ? 1
            : filters.selectRole === 'Inventory Manager'
              ? 2
              : undefined,
        search: debouncedSearch || undefined,
      })
    );
  }, [
    dispatch,
    debouncedSearch,
    filters.selectDistrict,
    filters.selectRole,
    filters.page,
    filters.limit,
  ]);

  useEffect(() => {
    dispatch(setPage(1));
  }, [dispatch, filters.selectDistrict, filters.selectRole, debouncedSearch, filters.limit]);

  const tableData = users.data?.map((user) => ({
    ...user,
    district_id: districts.find((d) => d.id === user.district_id)?.name || 'Unknown',
    category_id: user.category_id === 1 ? 'DSO' : 'Inventory Manager',
  }));

  const handleView = (row: UserGetDataResponse) => {
    setViewUser(row);
    setEditType(row.category_id === 'Inventory Manager' ? 'Inventory Manager' : 'DSO');
    setShowUserDeatils(true);
  };

  const handleEdit = async (row: UserGetDataResponse) => {
    const password = decrypt(row.password_hash);
    setSelectedUser({
      id: row.id,
      name: row.name,
      district_id: districts.find((d) => d.name === row.district_id)?.id.toString(),
      phone: row.phone,
      email: row.email,
      password: password,
      assigned_warehouse_ids:
        row.category_id === 'Inventory Manager'
          ? row?.adminWarehouses.map((data) => data?.warehouseId.toString())
          : undefined,
    });
    setEditType(row.category_id === 'Inventory Manager' ? 'Inventory Manager' : 'DSO');
    setEditVisible(true);
  };

  const handleDelete = (row: UserGetDataResponse) => {
    setUserToDelete(row);
    setEditType(row.category_id === 'Inventory Manager' ? 'Inventory Manager' : 'DSO');
    setDeleteUserConfirmation(true);
  };

  const handleConfirmUserDelete = (row: UserGetDataResponse) => {
    dispatch(deleteUsers([row.id]))
      .unwrap()
      .then(() => {
        setDeletedUser(row);
        setDeleteUserConfirmation(false);
        setUserToDelete(null);
        setShowDeleteSuccess(true);
        if (user?.user_level === 2) {
          dispatch(
            getUsers({
              page: filters.page,
              limit: filters.limit,
              district_id: filters.selectDistrict ? Number(filters.selectDistrict) : undefined,
              category_id:
                filters.selectRole === 'DSO'
                  ? 1
                  : filters.selectRole === 'Inventory Manager'
                    ? 2
                    : undefined,
              search: debouncedSearch || undefined,
            })
          );
        } else {
          dispatch(getRequestUsers({ page: 1, limit: 10 }));
        }
      })
      .catch((err) => {
        console.error('Delete failed:', err);
      });
  };

  const handleEditSubmit = () => {
    dispatch(
      getUsers({
        page: filters.page,
        limit: filters.limit,
        district_id: filters.selectDistrict ? Number(filters.selectDistrict) : undefined,
        category_id:
          filters.selectRole === 'DSO'
            ? 1
            : filters.selectRole === 'Inventory Manager'
              ? 2
              : undefined,
        search: debouncedSearch || undefined,
      })
    );
    setEditVisible(false);
    const message =
      user?.user_level === 2
        ? 'Your changes have been saved successfully.'
        : 'User update request sent successfully.';

    setSuccessMessage(message);
    setShowSuccessModal(true);
  };
  const handleMultipleUserDelete = () => {
    if (selectedUserIds.length === 0) return;

    dispatch(deleteUsers(selectedUserIds))
      .unwrap()
      .then(() => {
        setSelectedUserIds([]);
        setDeleteMultiUserConfirmation(false);
        setSuccessMessage('Selected users deleted successfully.');
        setShowSuccessModal(true);
        dispatch(
          getUsers({
            page: filters.page,
            limit: filters.limit,
            district_id: filters.selectDistrict ? Number(filters.selectDistrict) : undefined,
            category_id:
              filters.selectRole === 'DSO'
                ? 1
                : filters.selectRole === 'Inventory Manager'
                  ? 2
                  : undefined,
            search: debouncedSearch || undefined,
          })
        );
      })
      .catch((err) => {
        console.error('Bulk delete failed:', err);
      });
  };

  const handleExportUsers = async () => {
    try {
      const csvBlob = await exportUsers({
        search: filters.searchQuery || undefined,
        district_id: filters.selectDistrict ? Number(filters.selectDistrict) : undefined,
        category_id:
          filters.selectRole === 'DSO'
            ? 1
            : filters.selectRole === 'Inventory Manager'
              ? 2
              : undefined,
        ids: selectedUserIds.length > 0 ? selectedUserIds.join(',') : undefined,
      });

      const url = window.URL.createObjectURL(new Blob([csvBlob], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'users.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <>
      <NotificationModal
        show={deleteUserConfirmation}
        onClose={() => setDeleteUserConfirmation(false)}
        type="delete"
        title="Delete"
        message={
          editType === 'Inventory Manager'
            ? 'Are you sure you want to delete this Inventory Manager?'
            : 'Are you sure you want to delete this DSO?'
        }
        onConfirm={() => userToDelete && handleConfirmUserDelete(userToDelete)}
        onCancel={() => setDeleteUserConfirmation(false)}
      />
      {!showSuccessModal && (
        <NotificationModal
          show={deleteMultiUserConfirmation}
          onClose={() => setDeleteMultiUserConfirmation(false)}
          type="delete"
          title="Multi Delete"
          message="Are you sure you want to multi delete"
          onConfirm={() => handleMultipleUserDelete()}
          onCancel={() => setDeleteMultiUserConfirmation(false)}
        />
      )}

      {showSuccessModal && (
        <NotificationModal
          show={true}
          title="Success"
          type="success"
          message={successMessage}
          onClose={() => setShowSuccessModal(false)}
        />
      )}

      <NotificationModal
        show={showDeleteSuccess}
        onClose={() => setShowDeleteSuccess(false)}
        type="success"
        title="Success"
        message={
          user?.user_level === 2
            ? `User ${deletedUser?.name} has been deleted successfully.`
            : 'User delete request sent successfully.'
        }
      />

      <CreateUpdateUser
        type={editType}
        mode="edit"
        visible={editVisible}
        initialValues={selectedUser}
        onClose={() => setEditVisible(false)}
        onSubmit={handleEditSubmit}
      />

      <UserDetailsModal
        type={editType}
        visible={showUserDeatils}
        onClose={() => setShowUserDeatils(false)}
        user={{
          name: viewUser?.name ?? '',
          role: viewUser?.category_id ?? '',
          district: viewUser?.district_id ?? '',
          email: viewUser?.email ?? '',
          phoneNo: viewUser?.phone ?? '',
          warehouse: viewUser?.adminWarehouses?.length
            ? viewUser.adminWarehouses.map((item) => item.Warehouse.code).join(', ')
            : 'Not Assigned',
          password: viewUser?.password_hash ?? '',
        }}
      />

      {!userFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : (
        <>
          <Row>
            <Typography variant="base">Users List</Typography>
            <Row className="gap-2">
              {!!tableData?.length && (
                <Button
                  size="xs"
                  text="Export"
                  variant="ghost"
                  icon="Download01Icon"
                  onClick={handleExportUsers}
                />
              )}

              {selectedUserIds.length > 1 && (
                <Button
                  size="xs"
                  variant="ghost"
                  icon="Delete03Icon"
                  iconClassName="m-0"
                  disabled={selectedUserIds.length <= 1}
                  className={'text-alert border border-alert bg-alert/10 p-2 hover:bg-alert/20'}
                  onClick={() => {
                    setDeleteMultiUserConfirmation((prev) => !prev);
                  }}
                />
              )}
            </Row>
          </Row>
          <Row className="justify-start w-full gap-2 mt-4">
            <SearchBar
              placeholder="Search by Name, e-mail, Phone no."
              className="w-full lg:flex-1"
              value={filters.searchQuery}
              onChange={(val) => dispatch(setSearchQuery(val))}
              onSearch={(val) => dispatch(setSearchQuery(val))}
            />

            {user?.user_level === 2 && (
              <>
                <Dropdown
                  id="user-management-select-role"
                  className="w-1/4"
                  placeholder="Select Role"
                  options={['DSO', 'Inventory Manager'].map((role) => ({
                    label: role,
                    value: role,
                  }))}
                  value={filters.selectRole}
                  onChange={(val) => dispatch(setSelectRole(val))}
                />
                <Dropdown
                  id="user-management-select-district"
                  className="w-1/4"
                  placeholder="Select District"
                  options={districts.map((district) => ({
                    label: district.name,
                    value: district.id.toString(),
                  }))}
                  value={filters.selectDistrict}
                  onChange={(val) => dispatch(setSelectDistrict(val))}
                />
              </>
            )}
          </Row>
          <Table
            showActions
            withCheckbox
            columns={columns}
            data={tableData}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelectionChange={(selected) => {
              const selectedIds = selected.map((row) => row.id);
              if (!isEqual(selectedUserIds, selectedIds)) {
                setSelectedUserIds(selectedIds);
              }
            }}
          />
        </>
      )}

      {userFetched && !tableData?.length && (
        <NoContent
          icon="UserCircle02Icon"
          title="No User found"
          subtitle="No users match the current filters. You can adjust the filters or add a new 'DSO' or 'Inventory Manager'."
        />
      )}

      <Pagination
        totalPages={users.total_pages}
        currentPage={filters.page}
        onPageChange={(page) => dispatch(setPage(page))}
        onRecordsPerPageChange={(limit) => dispatch(setLimit(limit))}
        recordsPerPage={users?.total}
      />
    </>
  );
};

export default UserListTable;
