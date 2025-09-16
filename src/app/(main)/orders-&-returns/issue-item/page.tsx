import { Breadcrumb, Typography } from '@/components';
import IssueItemsDetails from './IssueItemsDetails';

export const metadata = {
  title: 'Issue Items',
  description: 'Overview of items to issue.',
};

const IssueItemDetails = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Issue Item
      </Typography>
      <IssueItemsDetails />
    </>
  );
};

export default IssueItemDetails;
