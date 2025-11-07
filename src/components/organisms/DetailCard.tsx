'use client';

import React, { ReactNode, useState, cloneElement, isValidElement } from 'react';
import { twMerge } from 'tailwind-merge';
import { Button, Chip, Row, TextArea, Typography } from '../atoms';
import { requestRemarksField } from '@/schemas';

interface CardProps {
  title?: string;
  requestId: string;
  columns?: number;
  status: string;
  acceptButtonText?: string;
  rejectButtonText?: string;
  children: ReactNode;
  showHandler?: boolean;
  cancelRequest?: boolean;
  onAccept?: () => Promise<void> | void;
  onDecline?: () => Promise<void> | void;
  className?: string;
  remarks?: string;
  setRemarks?: (val: string) => void;
  validateRemarks?: (val: string) => string | null;
}

const DetailCard = ({
  requestId,
  status,
  children,
  showHandler = false,
  onAccept = () => {},
  onDecline = () => {},
  className = '',
  acceptButtonText = 'Approve',
  rejectButtonText = 'Reject',
  title = 'Tournament/Competition',
  columns = 2,
  remarks: externalRemarks,
  setRemarks: setExternalRemarks,
  validateRemarks: customValidate,
  cancelRequest = false,
}: CardProps) => {
  const [internalRemarks, setInternalRemarks] = useState('');
  const [error, setError] = useState<string | null>(null);

  const remarks = externalRemarks ?? internalRemarks;
  const setRemarks = setExternalRemarks ?? setInternalRemarks;

  const defaultValidate = (val: string) => {
    const result = requestRemarksField.safeParse(val);
    if (!result.success) {
      return result.error.errors[0].message;
    }
    return null;
  };

  const runValidation = (val: string) => {
    const errorMsg = customValidate ? customValidate(val) : defaultValidate(val);
    setError(errorMsg);
    return !errorMsg;
  };

  const handleAccept = () => {
    if (runValidation(remarks)) {
      onAccept();
    }
  };

  const handleDecline = () => {
    if (runValidation(remarks)) {
      onDecline();
    }
  };

  return (
    <div className={twMerge('bg-white rounded-lg pb-3 border border-mist', className)}>
      <Row className="shadow-light gap-4 py-3 px-3">
        <Row className="gap-4">
          <Button
            text={requestId}
            variant="ghost"
            className="text-base rounded-md pointer-events-none px-3.5 py-1"
          />
          <Typography variant="base">{title}</Typography>
        </Row>
        <Chip
          label={
            status === 'in_review'
              ? 'In Review'
              : status
                ? status.charAt(0).toUpperCase() + status.slice(1)
                : ''
          }
          className="py-1.75 px-3.25"
        />
      </Row>
      <Row className={`grid grid-cols-${columns} gap-6 mt-3 px-4 pb-2`}>
        {React.Children.map(children, (child) => {
          if (!isValidElement(child)) return child;
          const typedChild = child as React.ReactElement<{
            className?: string;
            children?: ReactNode;
          }>;

          const firstChild = Array.isArray(typedChild.props.children)
            ? typedChild.props.children[0]
            : typedChild.props.children;

          let label = '';

          if (isValidElement(firstChild)) {
            const firstTyped = firstChild as React.ReactElement<{
              children?: ReactNode;
            }>;
            if (typeof firstTyped.props.children === 'string') {
              label = firstTyped.props.children;
            }
          }

          if (label === 'Remark By Admin' || label === 'Remark By Inventory Manager') {
            return cloneElement(typedChild, {
              className: twMerge(typedChild.props.className, 'col-span-full'),
            });
          }

          return typedChild;
        })}
      </Row>
      {cancelRequest && (
        <Row className="justify-end mr-3">
          <Button text="Cancel Request" variant="reject" onClick={onAccept} />
        </Row>
      )}

      {showHandler && (
        <>
          <Row className="col-span-2 mt-2 px-3">
            <TextArea
              id="remark"
              label="Remark"
              value={remarks}
              onChange={(e) => {
                const val = e.target.value;
                setRemarks(val);
                runValidation(val);
              }}
              placeholder="Write remark here.."
              required
              error={error ?? undefined}
            />
          </Row>
          <Row className="col-span-2 justify-end gap-2 mr-3 mt-5">
            <Button variant="reject" text={rejectButtonText} onClick={handleDecline} />
            <Button variant="primary" text={acceptButtonText} onClick={handleAccept} />
          </Row>
        </>
      )}
    </div>
  );
};

export default DetailCard;
