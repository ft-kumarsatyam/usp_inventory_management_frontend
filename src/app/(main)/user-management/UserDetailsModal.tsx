'use client';
import { Column, Modal, Typography, Icon, Row, Chip } from '@/components';
import { decrypt } from '@/lib/decrypt';
import { useAppSelector } from '@/store/hooks';
import { useEffect, useState } from 'react';

type UserType = 'DSO' | 'Inventory Manager';

type UserDetailsModalProps = {
  visible: boolean;
  onClose: () => void;
  type: UserType;
  user: {
    name: string;
    role: string | number;
    district: string | number;
    email: string;
    phoneNo: string;
    warehouse?: string;
    password?: string;
    actionType?: string;
  };
};

const capitalizeFirst = (text?: string) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : '';

const UserDetailsModal: React.FC<UserDetailsModalProps> = ({ visible, onClose, type, user }) => {
  const isInventoryManager = type === 'Inventory Manager';
  const password = decrypt(user.password ?? '');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const { user: member } = useAppSelector((state) => state.profile);

  useEffect(() => {
    if (visible) setShowPassword(false);
  }, [visible]);

  const togglePassword = () => setShowPassword((p) => !p);

  if (!visible) return null;

  const fields = [
    { label: 'Name', value: user.name },
    { label: 'Role', value: user.role },
    ...(member?.user_level === 2 ? [{ label: 'District', value: user.district }] : []),
    ...(isInventoryManager ? [{ label: 'Assigned Warehouse', value: user.warehouse }] : []),
    { label: 'Email ID', value: user.email },
    { label: 'Contact No.', value: user.phoneNo },
    ...(user.actionType ? [{ label: 'Action type', value: user.actionType, isChip: true }] : []),
    {
      label: 'Password',
      isPassword: true,
      value: password,
    },
  ];

  return (
    <Modal
      showShadow
      title="User Details"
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
              {field.isPassword ? (
                <Row className="flex gap-10 justify-start">
                  <Typography variant="base">
                    {showPassword ? field.value : '*'.repeat(String(field.value).length)}
                  </Typography>
                  <Icon
                    name={showPassword ? 'ViewIcon' : 'ViewOffSlashIcon'}
                    className="cursor-pointer"
                    onClick={togglePassword}
                  />
                </Row>
              ) : field.isChip ? (
                <Chip label={capitalizeFirst(field.value)} className="px-2 py-0.5 max-w-fit" />
              ) : (
                <Typography variant="base">{field.value}</Typography>
              )}
            </Column>
          ))}
        </Row>
      </Column>
    </Modal>
  );
};

export default UserDetailsModal;
