'use client';
import { Column, Modal, Row, Typography } from '@/components';
import { useAppSelector } from '@/store/hooks';

type UserDetailsModalProps = {
  visible: boolean;
  onClose: () => void;
  warehouse: {
    name: string;
    code: string | number;
    district: string | undefined;
    address?: string;
    status: string;
    request_status?: string;
    assigned_inventory_manager?: string | undefined;
    capacity: string;
    long: number;
    lat: number;
  };
};

const WarehouseDetailsModal: React.FC<UserDetailsModalProps> = ({
  visible,
  onClose,
  warehouse,
}) => {
  const { user } = useAppSelector((state) => state.profile);

  if (!visible) return null;

  const fields = [
    { label: 'Name', value: warehouse.name },
    { label: 'Code', value: warehouse.code },
    ...(user?.user_level === 2 ? [{ label: 'District', value: warehouse.district }] : []),
    {
      label: 'Assigned Inventory Manager',
      value: warehouse.assigned_inventory_manager || 'N/A',
    },
    { label: 'Capacity', value: warehouse.capacity },
    { label: 'Action type', value: warehouse.request_status },
    { label: 'Address', value: warehouse.address },
    { label: 'Status', value: warehouse.status },
    {
      label: 'Coordinates',
      value:
        warehouse.lat === 0 && warehouse.long === 0 ? '-' : `${warehouse.lat}, ${warehouse.long}`,
    },
  ];

  return (
    <Modal
      showShadow
      title="Warehouse Details"
      showAccept={false}
      declineText="Close"
      className="max-w-4xl"
      onDecline={onClose}
    >
      <Column className="space-y-6">
        <Row className="grid grid-cols-3 gap-8">
          {fields.map((field, index) => (
            <Column key={index} className="flex-1">
              <Typography className="text-stone">{field.label}</Typography>
              <Typography variant="base">{field.value}</Typography>
            </Column>
          ))}
        </Row>
      </Column>
    </Modal>
  );
};

export default WarehouseDetailsModal;
