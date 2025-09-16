'use client';
import { CardWrapper, DetailCard, NotificationModal, Row, Stepper, Typography } from '@/components';
import RequestedItemTable from './RequestedItemTable';
import { useEffect, useState } from 'react';
import { getRequestById } from '@/store/slices/getRequestDetailById';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSearchParams } from 'next/navigation';
import { requestResponse } from '@/services/requestService';
import { useRouter } from 'next/navigation';
import { formatDate } from '@/lib/formatDate';
import { AxiosError } from 'axios';

const RequestHistory = () => {
  const [remarks, setRemarks] = useState('');
  const [requestApproveSuccessful, setRequestApproveSuccessful] = useState(false);
  const [requestApproveUnsuccessful, setRequestApproveUnsuccessful] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const requestId = Number(searchParams.get('requestId'));
  const dispatch = useAppDispatch();
  const { data } = useAppSelector((state) => state.requestId);
  const { user } = useAppSelector((state) => state.profile);
  const [notificationMessage, setNotificationMessage] = useState('');

  const requestFields = [
    { label: 'Requested By', value: data?.requestedBy?.name ?? data?.requestedByDso?.name ?? '-' },
    { label: 'Department', value: data?.requestedBy?.department ?? 'N/A' },
    { label: 'District', value: data?.district_name?.name },
    {
      label: 'Requested Date',
      value: formatDate(data?.createdAt) ?? '-',
    },
    {
      label: 'Duration',
      value:
        data?.from_date && data?.to_date
          ? `${formatDate(data.from_date)} - ${formatDate(data.to_date)}`
          : '-',
    },
    { label: 'Item Quantity', value: data?.total_items },
    ...(data?.remark_by_admin && data.status !== 'rejected'
      ? [
          {
            label: 'Allocated Date',
            value:
              data?.allocated_from_date && data?.allocated_to_date
                ? `${formatDate(data.allocated_from_date)} - ${formatDate(data.allocated_to_date)}`
                : '-',
          },
        ]
      : []),
    ...(data?.status !== 'in_review' && data?.status !== 'cancelled'
      ? [
          {
            label: 'Remark By Admin',
            value: data?.remark_by_admin ?? '-',
          },
          ...(data?.status !== 'rejected'
            ? [
                {
                  label: 'Remark By Inventory Manager',
                  value: data?.remark_by_inventory ?? '-',
                },
              ]
            : []),
        ]
      : []),
  ];

  const timelineData = (data?.updates ?? []).map((update) => {
    const date = formatDate(update.update_date);
    return {
      date: date,
      title: update.message,
    };
  });

  const handleSubmit = async (selectedAction: 'approve' | 'reject') => {
    try {
      const response = await requestResponse(
        { action: selectedAction, remark_by_admin: remarks },
        requestId
      );

      setNotificationMessage(response?.message || 'Request responded successfully');
      setRequestApproveSuccessful(true);
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as AxiosError<{ message?: string }>;

      const backendErrorMessage =
        axiosError.response?.data?.message ||
        axiosError.message ||
        'Request responded unsuccessfully';

      setNotificationMessage(backendErrorMessage);
      setRequestApproveUnsuccessful(true);
    }
  };

  useEffect(() => {
    dispatch(getRequestById({ requestId }));
  }, [dispatch, requestId]);

  return (
    <>
      <Row className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <DetailCard
          title={`${data?.purpose_of_use || ''} / ${(data?.activity_name || '')
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')}`}
          status={data?.status ?? ''}
          requestId={data?.requestId ?? ''}
          showHandler={data?.status === 'in_review' && user?.user_level === 2}
          onAccept={() => handleSubmit('approve')}
          onDecline={() => handleSubmit('reject')}
          remarks={remarks}
          setRemarks={setRemarks}
          validateRemarks={(val: string) => {
            if (!val.trim()) return 'Remark cannot be empty';
            if (val.length < 10) return 'Remark must be at least 10 characters';
            return null;
          }}
        >
          {requestFields.map(({ label, value }) => (
            <Row key={label} className="flex flex-col items-start justify-start">
              <Typography className="text-gray-500">{label}</Typography>
              <Typography weight="normal" variant="base">
                {String(value)}
              </Typography>
            </Row>
          ))}
        </DetailCard>
        <CardWrapper>
          <RequestedItemTable />
        </CardWrapper>
        <CardWrapper>
          <Typography variant="base">Request Update</Typography>
          <Stepper items={timelineData} />
        </CardWrapper>
      </Row>

      <NotificationModal
        show={requestApproveSuccessful}
        message={notificationMessage}
        type="success"
        onClose={() => {
          setRequestApproveSuccessful(false);
          router.back();
        }}
      />
      <NotificationModal
        show={requestApproveUnsuccessful}
        message={notificationMessage}
        type="wrong"
      />
    </>
  );
};

export default RequestHistory;
