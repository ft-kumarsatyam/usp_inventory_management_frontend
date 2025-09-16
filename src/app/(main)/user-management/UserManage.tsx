'use client';
import React, { useState } from 'react';
import { Button, CardWrapper, NotificationModal, Row, Typography } from '@/components';
import CreateUpdateUser from './CreateUpdateUser';
import { getUsers, resetFilters } from '@/store/slices/getUserSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { UserFormFields } from '@/schemas';

const UserManager = () => {
  const { user } = useAppSelector((state) => state.profile);
  const [showAddDSO, setShowAddDSO] = useState<boolean>(false);
  const [showAddIM, setShowAddIM] = useState<boolean>(false);
  const [useCreatedPop, setUserCreatedPop] = useState<boolean>(false);
  const [createdUser, setCreatedUser] = useState<UserFormFields | null>(null);
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.users);

  const handleCreateDSO = (user: UserFormFields) => {
    setShowAddDSO(false);
    setUserCreatedPop(true);
    setCreatedUser(user);
    dispatch(resetFilters());
    dispatch(getUsers({ page: 1, limit: filters.limit }));
  };

  const handleCreateInventoryManager = (user: UserFormFields) => {
    setShowAddIM(false);
    setUserCreatedPop(true);
    setCreatedUser(user);
    dispatch(resetFilters());
    dispatch(getUsers({ page: 1, limit: filters.limit }));
  };

  return (
    <>
      {showAddDSO && (
        <CreateUpdateUser
          type="DSO"
          mode="add"
          visible={showAddDSO}
          onClose={() => setShowAddDSO(false)}
          onSubmit={handleCreateDSO}
        />
      )}
      {showAddIM && (
        <CreateUpdateUser
          type="Inventory Manager"
          mode="add"
          visible={showAddIM}
          onClose={() => setShowAddIM(false)}
          onSubmit={handleCreateInventoryManager}
        />
      )}

      <NotificationModal
        show={useCreatedPop}
        onClose={() => setUserCreatedPop(false)}
        type="success"
        title="Success"
        message={
          user?.user_level === 2
            ? `User ${createdUser?.name ?? ''} has been created successfully.`
            : `User ${createdUser?.name ?? ''} request sent successfully.`
        }
      />

      <Row className="justify-start gap-4 overflow-auto scroll-hide">
        {user?.user_level === 2 && (
          <CardWrapper className="min-w-60 space-y-2 w-full">
            <Typography className="text-stone">Create DSO</Typography>
            <Button
              text="Add DSO"
              className="text-nowrap"
              onClick={() => setShowAddDSO((prev) => !prev)}
            />
          </CardWrapper>
        )}
        <CardWrapper className="min-w-60 space-y-2 w-full">
          <Typography className="text-stone">Create Inventory Manager</Typography>
          <Button
            text="Add Inventory Manager"
            className="text-nowrap"
            onClick={() => setShowAddIM((prev) => !prev)}
          />
        </CardWrapper>
      </Row>
    </>
  );
};

export default UserManager;
