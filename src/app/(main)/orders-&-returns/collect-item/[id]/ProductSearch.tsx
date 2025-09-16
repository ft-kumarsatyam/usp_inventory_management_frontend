'use client';
import { useState } from 'react';
import { Button, CardWrapper, Input, NotificationModal, Row } from '@/components';
import ProductDetailsModal from './ProductDetailsModal';
import { useSearchParams } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';

const ProductSearch = () => {
  const [barcodeId, setBarcodeId] = useState<string>('');
  const [isReturnModalOpen, setIsReturnModalOpen] = useState<boolean>(false);
  const [verifySuccessful, setVerifySuccessful] = useState<boolean>(false);
  const [verifyUnsuccessful, setVerifyUnsuccessful] = useState<boolean>(false);

  const { verifyCollectItem, error } = useAppSelector((state) => state.verifyCollectItemSlice);

  const searchParams = useSearchParams();
  const collectId = Number(searchParams.get('collectItemId'));

  const handleCheck = () => {
    setIsReturnModalOpen(true);
  };

  return (
    <CardWrapper className="flex-1 items-stretch p-5.25">
      <Row className="gap-3">
        <Input
          id="Product ID check"
          value={barcodeId}
          label="Product ID"
          placeholder="Enter Product ID Code"
          type="text"
          onChange={(e) => setBarcodeId(e.target.value)}
        />
        <Button
          text="Check"
          className={`mt-6.25 py-1.75 ${
            !barcodeId.trim() ? 'bg-secondary/40 cursor-not-allowed hover:bg-secondary/40' : ''
          }`}
          onClick={handleCheck}
          disabled={!barcodeId.trim()}
        />
      </Row>

      {isReturnModalOpen && (
        <ProductDetailsModal
          key={barcodeId}
          visible={isReturnModalOpen}
          requestId={String(collectId)}
          type="Verify Manually"
          barcodeId={barcodeId}
          onClose={() => setIsReturnModalOpen(false)}
          setVerifySuccessful={setVerifySuccessful}
          setVerifyUnsuccessful={setVerifyUnsuccessful}
        />
      )}

      <NotificationModal
        show={verifySuccessful}
        type="success"
        message={verifyCollectItem?.message || 'Item verified successfully!'}
        onClose={() => setVerifySuccessful(false)}
      />

      <NotificationModal
        show={verifyUnsuccessful}
        type="wrong"
        message={error || 'Failed to verify item.'}
        onClose={() => setVerifyUnsuccessful(false)}
      />
    </CardWrapper>
  );
};

export default ProductSearch;
