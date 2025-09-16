import { Breadcrumb, Typography } from '@/components';
import ItemCart from './ItemCart';

export const metadata = {
  title: 'Item Type Page',
  description: 'Submit and track service or inventory-related requests as a user.',
};

const ItemType = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Raise a Request
      </Typography>
      <ItemCart />
    </>
  );
};

export default ItemType;
