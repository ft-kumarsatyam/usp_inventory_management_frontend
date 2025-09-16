import { CardWrapper } from '@/components';
import DsoProductInventory from './ProductInventory';
import Stats from './Stats';

export const metadata = {
  title: 'Single Product Inventory',
  description: 'View all inventory items in the system.',
};

const Inventory = () => {
  return (
    <>
      <Stats />
      <CardWrapper>
        <CardWrapper noShadow noBorder className="w-full p-0">
          <DsoProductInventory />
        </CardWrapper>
      </CardWrapper>
    </>
  );
};

export default Inventory;
