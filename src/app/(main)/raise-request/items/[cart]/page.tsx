import { Breadcrumb, Typography } from '@/components';
import { CartForm } from './CartForm';

export const metadata = {
  title: 'Cart Page',
  description: 'Item added to cart by user',
};

const ItemType = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Cart
      </Typography>
      <CartForm />
    </>
  );
};

export default ItemType;
