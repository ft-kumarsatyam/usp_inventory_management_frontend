'use client';

import { FC, useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Button, Column, Icon, Row, Typography } from '../atoms';

type ModalType =
  | 'delete'
  | 'logout'
  | 'expired'
  | 'update'
  | 'wrong'
  | 'unsaved'
  | 'success'
  | 'approve';

type ModalConfig = {
  mainColor: string;
  gradient: string;
  buttonColor: string;
  icon: string;
  title: string;
  description: string;
  leftButton: string;
  rightButton: string;
};

interface NotificationModalProps {
  show: boolean;
  type?: ModalType;
  title?: string;
  message?: string;
  icon?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  onClose?: () => void;
  confirmText?: string;
  cancelText?: string;
}

const defaultModalData: Record<ModalType, ModalConfig> = {
  delete: {
    mainColor: 'text-alert',
    gradient: 'from-alert/20 from-20% to-white',
    buttonColor: 'bg-alert hover:bg-red-600',
    icon: 'Delete02Icon',
    title: 'Delete?',
    description: 'Are you sure you want to delete this?',
    leftButton: 'Cancel',
    rightButton: 'Delete',
  },
  logout: {
    mainColor: 'text-purple',
    gradient: 'from-violet-100 from-20% to-white',
    buttonColor: '',
    icon: 'Logout03Icon',
    title: 'Log Out?',
    description: 'Are you sure you want to Log Out?',
    leftButton: 'Stay Logged In',
    rightButton: 'Log Out',
  },
  expired: {
    mainColor: 'text-purple',
    gradient: 'from-violet-100 from-20% to-white',
    buttonColor: 'bg-purple hover:bg-purple-700 focus:ring-purple-500',
    icon: 'HourglassIcon',
    title: 'Your Session Has Expired',
    description: 'Please Log In again to continue.',
    leftButton: 'Cancel',
    rightButton: 'Log in',
  },
  update: {
    mainColor: 'text-secondary',
    gradient: 'from-violet-100 from-20% to-white',
    buttonColor: 'bg-secondary hover:bg-secondary',
    icon: 'InformationCircleIcon',
    title: 'New Update Available',
    description: 'Refresh the page to apply changes.',
    leftButton: 'Skip',
    rightButton: 'Refresh',
  },
  success: {
    mainColor: 'text-success',
    gradient: 'from-green-100 from-20% to-white',
    buttonColor: 'bg-success hover:bg-green-600 focus:ring-green-500',
    icon: 'CheckmarkCircle02Icon',
    title: 'Success',
    description: 'Your changes have been saved.',
    leftButton: '',
    rightButton: '',
  },
  approve: {
    mainColor: 'text-success',
    gradient: 'from-green-100 from-20% to-white',
    buttonColor: 'bg-success hover:bg-green-600 focus:ring-green-500',
    icon: 'CheckmarkCircle02Icon',
    title: 'Item Added Successfully!',
    description: 'Your item has been added to the inventory.',
    leftButton: 'Close',
    rightButton: 'View Items',
  },
  wrong: {
    mainColor: 'text-alert',
    gradient: 'from-red-100 from-20% to-white',
    buttonColor: 'bg-alert hover:bg-red-600 focus:ring-red-500',
    icon: 'CancelCircleIcon',
    title: 'Something Went Wrong!',
    description: 'Please try again later.',
    leftButton: '',
    rightButton: '',
  },
  unsaved: {
    mainColor: 'text-alert',
    gradient: 'from-red-100 from-20% to-white',
    buttonColor: 'bg-alert hover:bg-red-600 focus:ring-red-500',
    icon: 'Alert01Icon',
    title: 'Unsaved Changes!',
    description: 'Make sure to save before leaving.',
    leftButton: 'Skip',
    rightButton: 'Save Changes',
  },
};

const NotificationModal: FC<NotificationModalProps> = ({
  show,
  type,
  title,
  message,
  icon,
  onConfirm,
  onClose,
  onCancel,
  confirmText,
  cancelText,
}) => {
  const [visible, setVisible] = useState(show);
  const config = type ? defaultModalData[type] : undefined;
  const isAutoClosable = type === 'success' || type === 'wrong';
  const shouldShowButtons = !isAutoClosable;
  const shouldShowCloseIcon = !isAutoClosable;

  useEffect(() => {
    setVisible(show);
  }, [show]);

  useEffect(() => {
    let timer: NodeJS.Timeout | undefined;

    if (visible && isAutoClosable) {
      timer = setTimeout(() => {
        setVisible(false);
        onClose?.(); // Inform parent
      }, 3000);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [visible, isAutoClosable, onClose]);

  const handleClose = () => {
    setVisible(false);
    onClose?.();
  };

  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.currentTarget === e.target) {
      handleClose();
    }
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center h-full bg-opacity-50 bg-abyss/25"
      aria-modal="true"
      role="dialog"
      onClick={handleBackgroundClick}
    >
      <div
        className={twMerge(
          'relative w-full max-w-lg max-h-[90vh] overflow-hidden bg-white rounded-lg shadow p-4'
        )}
      >
        {shouldShowCloseIcon && (
          <Row className="justify-end">
            <Icon
              name="Cancel01Icon"
              className="cursor-pointer text-abyss hover:text-slate"
              onClick={handleClose}
            />
          </Row>
        )}

        {config && (
          <Row
            className={`justify-center size-25 rounded-full mx-auto mb-4 bg-gradient-radial bg-radial ${config.gradient}`}
          >
            <Icon name={icon || config.icon} size={40} className={config.mainColor} />
          </Row>
        )}

        <Column>
          <Typography variant="2xl" className="mb-2 font-semibold text-abyss" align="center">
            {title || config?.title}
          </Typography>
          <Typography className="mb-5 text-sm text-stone" align="center">
            {message || config?.description}
          </Typography>
        </Column>

        {shouldShowButtons && (
          <Row className="justify-center gap-2 mt-4">
            <Button
              onClick={onCancel}
              className="px-12"
              variant="ghost"
              text={cancelText || config?.leftButton || 'Cancel'}
            />
            <Button
              onClick={onConfirm}
              className={`text-white ${config?.buttonColor} px-12`}
              text={confirmText || config?.rightButton || 'Confirm'}
            />
          </Row>
        )}
      </div>
    </div>
  );
};

export default NotificationModal;
