'use client';
import { Breadcrumb, CardWrapper, Typography } from '@/components';
import dynamic from 'next/dynamic';

// Force no SSR to avoid File reference during build
const CategoryTable = dynamic(() => import('./ProductTable'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center min-h-80">Loading...</div>,
});
const CategoryRequestTable = dynamic(() => import('./CategoryRequestTable'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center min-h-80">Loading...</div>,
});

const page = () => {
  return (
    <>
      <Breadcrumb />
      <Typography className="my-3" weight="medium" variant="xl">
        Category
      </Typography>
      <CardWrapper noShadow noBorder className="w-full p-4">
        <CategoryTable />
      </CardWrapper>
      <CardWrapper noShadow noBorder className="w-full p-4 mt-5">
        <CategoryRequestTable />
      </CardWrapper>
    </>
  );
};

export default page;
