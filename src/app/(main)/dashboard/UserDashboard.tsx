'use client';

import { CardWrapper } from '@/components';
import UserRequestTable from './UserRequestTable';
import UserRequest from './UserRequest';
import { useAppSelector } from '@/store/hooks';

const UserDashboard = () => {
  const { user } = useAppSelector((state) => state.profile);

  return (
    <>
      {user?.user_level === 5 && (
        <>
          <UserRequest />
          <CardWrapper noShadow noBorder className="w-full mt-5 space-y-3">
            <UserRequestTable />
          </CardWrapper>
        </>
      )}
    </>
  );
};

export default UserDashboard;
