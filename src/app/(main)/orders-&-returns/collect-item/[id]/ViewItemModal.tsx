import Image from 'next/image';
import Barcode from 'react-barcode';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { Column, Input, Modal, Row, Typography } from '@/components';

type ItemDetails = {
  item_name: string;
  product_id: string;
  condition?: React.JSX.Element | string;
  images?: { item_sub_image: string }[];
};

type ViewItemModalProps = {
  item: ItemDetails;
  onClose: () => void;
};

const ViewItemModal = ({ item, onClose }: ViewItemModalProps) => {
  const images = item?.images || [];

  return (
    <Modal
      title="Product Details"
      showAccept={false}
      declineText="Close"
      className="max-w-110"
      onDecline={onClose}
    >
      <Column className="gap-3">
        <Input
          id={'item-name'}
          label="Item Name"
          value={item.item_name}
          onChange={() => {}}
          disabled={true}
        />
        <Input
          id={'Product Id'}
          label="Product ID"
          value={item.product_id}
          onChange={() => {}}
          disabled={true}
        />
        <Column>
          <Typography variant="sm" weight="medium" className="pb-1.5">
            Barcode
          </Typography>
          <Row className="border border-silver rounded-lg bg-mist pl-1  justify-start h-8.5 pointer-events-none">
            <Barcode
              value={item.product_id || ''}
              width={1}
              height={13}
              displayValue={false}
              background="#f0f4f8"
            />
          </Row>
        </Column>
      </Column>
      <Typography variant="sm" weight="medium" className="pb-1.5 mt-3">
        Last Updated Image
      </Typography>
      {images.length > 0 && (
        <Image
          src={buildImageUrl(images[0].item_sub_image)}
          width={172}
          height={172}
          alt="Main item image"
          className="object-contain w-full h-50 rounded-lg border border-fog bg-mist p-1"
        />
      )}

      {images.length > 1 && (
        <Row className="pt-3 gap-2 justify-start">
          {images.slice(1).map((img, index) => (
            <Row key={index} className="justify-center bg-fog rounded w-20 h-20">
              <Image
                src={buildImageUrl(img.item_sub_image)}
                width={48}
                height={48}
                alt={`Image ${index + 2}`}
                className="object-contain max-w-full max-h-full rounded-lg border border-fog bg-mist p-1"
              />
            </Row>
          ))}
        </Row>
      )}
    </Modal>
  );
};

export default ViewItemModal;
