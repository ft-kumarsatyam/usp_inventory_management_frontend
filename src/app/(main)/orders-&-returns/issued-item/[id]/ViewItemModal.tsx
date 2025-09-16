import Image from 'next/image';
import Barcode from 'react-barcode';
import { buildImageUrl } from '@/lib/buildImageUrl';
import { Column, Modal, Row, Typography } from '@/components';

type ItemDetails = {
  item_name: string;
  product_id: string;
  condition?: string;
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
      title="Item Details"
      showAccept={false}
      declineText="Close"
      className="max-w-90"
      onDecline={onClose}
    >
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
        <Row className="pt-3 gap-2">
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

      <Typography variant="base" weight="medium" className="my-2">
        {item.item_name}
      </Typography>

      <Row className="justify-start gap-16">
        <Column className="gap-0.5">
          <Typography weight="normal" variant="sm">
            Product ID
          </Typography>
          <Typography weight="normal" color="text-stone" variant="sm">
            {item.product_id}
          </Typography>
        </Column>
        {item.condition && (
          <Column className="gap-0.5">
            <Typography weight="normal" variant="sm">
              Condition
            </Typography>
            <Typography weight="normal" color="text-stone" variant="sm">
              {item?.condition
                ? item.condition.charAt(0).toUpperCase() + item.condition.slice(1).toLowerCase()
                : '-'}
            </Typography>
          </Column>
        )}
      </Row>

      <div className="border rounded-lg border-fog mt-2 pb-2 flex justify-center">
        <Barcode value={item.product_id || ''} height={55} width={2.2} fontSize={12} />
      </div>
    </Modal>
  );
};

export default ViewItemModal;
