import { Breadcrumb, Typography } from '@/components';
import { Metadata } from 'next';
import StatsCard from './StatsCard';
import InventoryTable from './InventoryTable';

interface PageProps {
  params: Promise<{ district: string }>;
  searchParams: Promise<{ id?: string }>;
}

export const metadata: Metadata = {
  title: 'Dashboard | District Wise Inventory |',
  description:
    'Access complete details of a selected inventory district wise, including key statistics, inventory insights, and performance metrics.',
};

const DistrictInventory = async ({ params }: PageProps) => {
  const { district } = await params;

  return (
    <>
      <Breadcrumb showDashboard={false} />
      <Typography className="my-3" weight="medium" variant="xl">
        {district}
      </Typography>
      <StatsCard />
      <InventoryTable />
    </>
  );
};

export default DistrictInventory;
