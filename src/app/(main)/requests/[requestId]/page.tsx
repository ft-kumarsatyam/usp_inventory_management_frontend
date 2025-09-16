import { Breadcrumb, Typography } from '@/components';
import { Metadata } from 'next';
import RequestHistory from './RequestHistory';

export const metadata: Metadata = {
  title: 'Request Management | Detailed All Request Review',
  description: 'Access complete details of a select all request',
};

const AllRequestIDPage = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Request
      </Typography>
      <RequestHistory />
    </>
  );
};

export default AllRequestIDPage;
