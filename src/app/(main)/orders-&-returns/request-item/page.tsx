import { Breadcrumb, Typography } from '@/components';
import RequestItemDetails from './RequestItemDetails';

export const metadata = {
  title: 'Request Details',
  description: 'Overview of request details page.',
};

const Dashboard = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Request
      </Typography>
      <RequestItemDetails />
    </>
  );
};

export default Dashboard;
