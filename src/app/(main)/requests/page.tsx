import { Breadcrumb, CardWrapper, Typography } from '@/components';
import ItemRequestTable from './ItemRequestTable';
import AllRequestTable from './AllRequestTable';

export const metadata = {
  title: 'Super Admin Requests Page',
  description: 'View and manage all user and inventory requests.',
};

const Requests = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Requests
      </Typography>
      <ItemRequestTable />
      <CardWrapper className="mt-5">
        <AllRequestTable />
      </CardWrapper>
    </>
  );
};

export default Requests;
