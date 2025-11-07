'use client';
import React from 'react';
import { Button, CardWrapper, Column, Row, Typography } from '../atoms';
import { Counter } from '../molecules';
import Image from 'next/image';

interface ItemCartViewProps {
  index: number;
  categoryName: string;
  subCategoryItems: string;
  img: string;
  totalQuantity: number;
  quantities: number;
  handleQuantityChange: (index: number, value: number) => void;
  onAddToCart: () => void;
}

const ItemCard = ({
  index,
  categoryName,
  subCategoryItems,
  totalQuantity,
  img,
  quantities,
  handleQuantityChange,
  onAddToCart,
}: ItemCartViewProps) => {
  return (
    <>
      <CardWrapper noShadow key={index} className="p-2 space-y-2">
        <CardWrapper
          noShadow
          className="bg-mist border border-fog px-7 py-4 flex justify-center min-h-50"
        >
          <Image src={img} alt="sasa" width={144} height={144} className="object-contain" />
        </CardWrapper>
        <Column>
          <Typography variant="sm" color="text-stone">
            {categoryName}
          </Typography>
          <Typography>{subCategoryItems}</Typography>
        </Column>
        <Row className="items-center justify-between">
          <Counter
            className="my-2"
            value={quantities}
            onChange={(val) => handleQuantityChange(index, val)}
            min={0}
            max={Number(totalQuantity) || 0}
          />
          <Typography variant="sm" color="text-slate">
            Av. Qt. - {totalQuantity}
          </Typography>
        </Row>
        <Button
          text="Add Cart"
          icon="ShoppingBasket02Icon"
          className={`w-full ${quantities <= 0 ? 'bg-secondary/40 cursor-not-allowed hover:bg-primary/40' : 'bg-secondary'}`}
          onClick={onAddToCart}
          disabled={quantities <= 0}
        />
      </CardWrapper>
    </>
  );
};

export default ItemCard;
