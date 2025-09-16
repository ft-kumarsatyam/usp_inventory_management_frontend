import { Breadcrumb, CardWrapper, Row, Typography } from '@/components';
import IssueItemTable from './IssueItemTable';
import CollectItemTable from './CollectItemTable';
import IssuedItemTable from './IssuedItemTable';
import AllRequestTable from './AllRequestTable';

export const metadata = {
  title: 'Order and Return',
  description: 'Overview of order and return activities.',
};

const Dashboard = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Orders & Returns
      </Typography>
      <Row className="gap-3 flex-col lg:flex-row lg:items-stretch">
        <CardWrapper className="w-full flex flex-col">
          <Typography variant="base">Issue Items</Typography>
          <IssueItemTable />
        </CardWrapper>
        <CardWrapper className="w-full flex flex-col">
          <Typography variant="base">Collect Items</Typography>
          <CollectItemTable />
        </CardWrapper>
      </Row>
      <IssuedItemTable />
      <AllRequestTable />
    </>
  );
};

export default Dashboard;
