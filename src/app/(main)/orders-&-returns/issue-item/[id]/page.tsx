import { Breadcrumb } from '@/components';
import AddItemTable from './AddItemTable';

export const metadata = {
  title: 'Issue Items',
  description: 'Overview of items to issue.',
};

const IssueItemDetails = () => {
  return (
    <>
      <Breadcrumb />
      <AddItemTable />
    </>
  );
};

export default IssueItemDetails;
