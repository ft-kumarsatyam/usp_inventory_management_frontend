import { Breadcrumb, Typography } from '@/components';
import RequestHistoryTable from './RequestHistoryTable';

export const metadata = {
  title: 'User Raise A Request Page',
  description: 'Submit and track service or inventory-related requests as a user.',
};

const RequestRaise = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Raise a Request
      </Typography>
      <RequestHistoryTable />
    </>
  );
};

export default RequestRaise;
