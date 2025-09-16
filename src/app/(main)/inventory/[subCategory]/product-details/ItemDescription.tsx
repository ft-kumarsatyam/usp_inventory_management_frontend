'use client';
import { CardWrapper, Typography } from '@/components/atoms';
import { useAppSelector } from '@/store/hooks';

const ItemDescription = () => {
  const { data } = useAppSelector((state) => state.getProductDetail);

  return (
    <CardWrapper className="w-full lg:w-1/2">
      <Typography variant="base" className="my-3">
        Product Specification
      </Typography>
      <ul className="list-disc px-5 space-y-3 min-h-40 max-h-40 overflow-y-auto">
        {data?.product_specification?.trim() ? (
          <li className="text-stone">
            <Typography className="text-stone" variant="sm">
              {data.product_specification}
            </Typography>
          </li>
        ) : (
          <Typography className="text-stone" variant="sm">
            -
          </Typography>
        )}
      </ul>
      <Typography variant="base" className="my-3">
        Item Description
      </Typography>
      <ul className="list-disc px-5 space-y-3 min-h-40 max-h-40 overflow-y-auto">
        <li className="text-stone">
          <Typography className="text-stone" variant="sm">
            {data?.item_description}
          </Typography>
        </li>
      </ul>
    </CardWrapper>
  );
};

export default ItemDescription;
