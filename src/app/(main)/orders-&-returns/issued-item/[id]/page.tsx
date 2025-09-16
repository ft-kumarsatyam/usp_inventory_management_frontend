import { Breadcrumb } from '@/components';
import ViewAllItemTable from './ViewAllItemTable';

export const metadata = {
  title: 'View Issue Items Details',
  description: 'Overview of view items detials.',
};

const ViewIssuedItemDetails = () => {
  return (
    <>
      <Breadcrumb />
      <ViewAllItemTable />
    </>
  );
};

export default ViewIssuedItemDetails;
