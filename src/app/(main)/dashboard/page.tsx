import { Row, Typography } from '@/components';
import { InventoryTable } from './InventoryTable';
import DistrictInventory from './DistrictInventory';
import ItemRequestTable from './ItemRequestTable';
import RequestTable from './RequestTable';
import LowStockCard from './LowStockCard';
import StatsCards from './StatsCards';
import ImTable from './ImTable';
import UserDashboard from './UserDashboard';

export const metadata = {
  title: 'Dashboard',
  description: 'View your dashboard overview and recent activity.',
};

const Dashboard = () => {
  return (
    <>
      <Typography className="mb-3" weight="medium" variant="xl">
        Dashboard
      </Typography>
      <StatsCards />
      <Row className="flex flex-wrap items-stretch gap-3">
        <InventoryTable />
        {/* Low Stock Alert Card */}

        <LowStockCard />
      </Row>
      <Row className="mt-5 gap-3 items-stretch lg:flex-row flex-col">
        <DistrictInventory />
        <ItemRequestTable />
      </Row>
      <RequestTable />
      <ImTable />
      <UserDashboard />
    </>
  );
};

export default Dashboard;
