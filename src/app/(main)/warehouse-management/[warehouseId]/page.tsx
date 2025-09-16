import { Breadcrumb, Typography } from '@/components';
import DetailsCard from './DetailsCard';
import StatsCard from './StatsCard';
import Filters from './Filters';
import { Metadata } from 'next';

interface PageProps {
  params: Promise<{ warehouseId: string }>;
  searchParams: Promise<{ id?: string }>;
}

export const metadata: Metadata = {
  title: 'Warehouse Management | Detailed Warehouse Overview',
  description:
    'Access complete details of a selected warehouse, including key statistics, inventory insights, and performance metrics.',
};

const WarehouseIDPage = async ({ params }: PageProps) => {
  const { warehouseId } = await params;

  return (
    <>
      <Breadcrumb />
      <Typography weight="medium" className="my-3" variant="2xl">
        {warehouseId}
      </Typography>
      <DetailsCard />
      <StatsCard />
      <Filters />
    </>
  );
};
export default WarehouseIDPage;
