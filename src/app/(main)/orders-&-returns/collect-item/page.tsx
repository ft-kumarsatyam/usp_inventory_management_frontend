import { Breadcrumb, Typography } from '@/components';
import { Metadata } from 'next';
import CollectItemCard from './CollectItemCard';
import RequestItemsTable from './RequestItemTable';
export const metadata: Metadata = {
  title: 'Collect Items',
  description: 'Overview of selected collect items',
};

const CollectIDPage = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Collect Items
      </Typography>
      <CollectItemCard />
      <RequestItemsTable />
    </>
  );
};

export default CollectIDPage;
