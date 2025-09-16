import { Breadcrumb, CardWrapper, Typography } from '@/components';
import DistrictInventoryTable from './DistrictInventoryTable';

const DistrictWiseInventory = () => {
  return (
    <>
      <Breadcrumb showDashboard={false} />
      <Typography className="my-3" weight="medium" variant="xl">
        District Wise Inventory
      </Typography>
      <CardWrapper>
        <DistrictInventoryTable />
      </CardWrapper>
    </>
  );
};

export default DistrictWiseInventory;
