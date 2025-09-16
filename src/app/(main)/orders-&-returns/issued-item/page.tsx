import { Breadcrumb, Typography } from '@/components';
import IssuedItemsDetails from './IssuedItemsDetails';

export const metadata = {
  title: 'Issued Items',
  description: 'Overview of issed items.',
};

const IssuedItemDetails = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Issued Item
      </Typography>
      <IssuedItemsDetails />
    </>
  );
};

export default IssuedItemDetails;
