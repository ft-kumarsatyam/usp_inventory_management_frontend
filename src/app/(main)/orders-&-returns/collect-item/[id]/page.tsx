import { Breadcrumb, Row, Typography } from '@/components';
import { Metadata } from 'next';
import ScanbarCode from './ScanbarCode';
import ProductSearch from './ProductSearch';
import ItemListTable from './ItemListTable';

export const metadata: Metadata = {
  title: 'Order & Returns | Collect Items | Items',
  description: 'Access complete details of a selected items',
};

const AllItemPage = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Collect Items
      </Typography>
      <Row className="justify-between gap-3">
        <ScanbarCode />
        <ProductSearch />
      </Row>
      <ItemListTable />
    </>
  );
};

export default AllItemPage;
