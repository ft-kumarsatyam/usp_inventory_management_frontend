import { Breadcrumb, Typography } from '@/components';
import RequestDetails from './RequestDetails';

export const metadata = {
  title: 'Request History',
  description: 'Overview of requests history.',
};

const RequestHistory = () => {
  return (
    <>
      <Breadcrumb />
      <Typography weight="medium" variant="xl" className="my-3">
        Request History
      </Typography>
      <RequestDetails />
    </>
  );
};

export default RequestHistory;
