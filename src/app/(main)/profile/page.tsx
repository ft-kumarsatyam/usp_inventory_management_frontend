import { Breadcrumb, Typography } from '@/components';
import ProfileCard from './ProfileCard';

export const metadata = {
  title: 'User Profile',
  description: 'View User Information.',
};

const Dashboard = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        My Profile
      </Typography>
      <ProfileCard />
    </>
  );
};

export default Dashboard;
