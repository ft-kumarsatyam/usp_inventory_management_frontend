import { Breadcrumb, CardWrapper, Typography } from '@/components';
import { UserManage, UserListTable, UserApprovalTable } from '.';

export const metadata = {
  title: 'Super Admin User Management',
  description: 'Manage users, roles, and permissions within the system.',
};

const UserManagement = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        User Management
      </Typography>
      <UserManage />
      <CardWrapper noShadow noBorder className="w-full mt-5 space-y-3">
        <UserListTable />
      </CardWrapper>
      <CardWrapper noShadow noBorder className="w-full mt-5 space-y-3">
        <UserApprovalTable />
      </CardWrapper>
    </>
  );
};

export default UserManagement;
