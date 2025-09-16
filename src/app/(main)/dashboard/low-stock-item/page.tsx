import { Breadcrumb, CardWrapper, Row, Typography } from '@/components';
import InventoryTable from './InventoryTable';

const LowStock = () => {
  return (
    <>
      <Breadcrumb showDashboard={false} />
      <Typography className="my-3" weight="medium" variant="xl">
        Low Stock Items
      </Typography>
      <CardWrapper>
        <Row className="flex-col lg:flex-row items-start gap-4">
          <CardWrapper noShadow noBorder className="w-full p-0">
            <InventoryTable />
          </CardWrapper>
        </Row>
      </CardWrapper>
    </>
  );
};

export default LowStock;
