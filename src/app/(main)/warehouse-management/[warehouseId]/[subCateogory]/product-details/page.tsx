import { Breadcrumb, Button, CardWrapper, Column, Row, Stepper, Typography } from '@/components';
import React from 'react';
import ProductDetail from './ProductDetail';
import ItemDescription from './ItemDescription';

const ProductDetailspage = () => {
  const timelineData = [
    {
      title: 'Wrap',
      date: '25 June, 2025',
      description: 'Goes in scrap store.',
    },
    {
      title: 'Scrap',
      date: '30 June, 2025',
      description:
        'Moved to the scrap store after multiple unsuccessful repairs and damage reports.',
    },
    {
      title: 'Return',
      date: '24 June, 2025',
      description:
        'Returned by Ram Prasad with visible cracks on the surface and broken handle. Item marked as damaged in the system.',
    },
    {
      title: 'Assign',
      date: '12 June, 2025',
      description:
        'Assigned to Ram Prasad from the Dehradun central store with an expected return date of 24 June, 2025. Issued under request ID #DK-7724.',
    },
    {
      title: 'Inspection',
      date: '10 June, 2025',
      description:
        'Inspected by quality control team before issuing. Found to be in good working condition.',
    },
    {
      title: 'Added to inventory',
      date: '30 May, 2025',
      description:
        'Added to the inventory by Dehradun Inventory Manager Anjali Singh. Item ID: INV-4012.',
    },
    {
      title: 'Procured',
      date: '20 May, 2025',
      description:
        'Item purchased from Om Sports Supplies via procurement request #PR-2321. Approved by Procurement Officer.',
    },
  ];

  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" variant="xl">
        Product Details
      </Typography>
      <ProductDetail />
      <Column className="flex flex-col lg:flex-row gap-4 pt-5">
        <CardWrapper className="w-full lg:w-1/2">
          <Row>
            <Typography variant="base">Item History</Typography>
            <Button variant="ghost" text="Expand" />
          </Row>
          <Row className="px-3 py-3">
            <Stepper items={timelineData} />
          </Row>
        </CardWrapper>
        <ItemDescription />
      </Column>
    </>
  );
};

export default ProductDetailspage;
