'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { buildImageUrl } from '@/lib/buildImageUrl';
import {
  Table,
  Chip,
  CardWrapper,
  Row,
  Pagination,
  Typography,
  NotificationModal,
  NoContent,
  Loader,
} from '@/components';
import { CategoryRequest } from '@/services/categoryRequestService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getCategoryRequest } from '@/store/slices/getCategoryRequestSlice';
import { updateCategoryRequest } from '@/store/slices/updateCategoryRequestSlice';
import { getCategory } from '@/store/slices/getCategorySlice';

const CategoryRequestTable = () => {
  const dispatch = useAppDispatch();
  const {
    data: requestData,
    totalPages,
    currentPage,
    total,
    fetched,
  } = useAppSelector((state) => state.getCategoryRequest);
  const { data: sports } = useAppSelector((state) => state.sports);
  const { user } = useAppSelector((state) => state.profile);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState<boolean>(false);
  const [showErrorModal, setShowErrorModal] = useState<boolean>(false);
  const [requestMessage, setRequestMessage] = useState<string>('');
  const [pendingAction, setPendingAction] = useState<{
    id: number;
    status: 'approved' | 'rejected';
  } | null>(null);
  const modalConfig: {
    type: 'approve' | 'delete';
    title: string;
    message: string;
    confirmText: string;
    icon: string;
  } =
    pendingAction?.status === 'rejected'
      ? {
          type: 'delete',
          title: 'Reject?',
          message: 'Are you sure you want to reject this?',
          confirmText: 'Reject',
          icon: 'CancelCircleIcon',
        }
      : {
          type: 'approve',
          title: 'Approve?',
          message: 'Are you sure you want to approve this?',
          confirmText: 'Confirm',
          icon: 'CheckmarkCircle02Icon',
        };

  useEffect(() => {
    dispatch(getCategoryRequest({ page: 1, size: 10 }));
  }, [dispatch]);

  const columns: {
    header: string;
    accessor: keyof CategoryRequest;
    render?: (value: unknown, row: CategoryRequest) => React.ReactNode;
  }[] = [
    {
      header: 'Category Name',
      accessor: 'category_name',
      render: (value, row) => (
        <Row className="justify-start gap-2">
          {row.upload_image && (
            <CardWrapper className="flex justify-center bg-mist border border-fog p-0.5 rounded h-8 w-8">
              <Image
                src={buildImageUrl(row.upload_image)}
                alt={String(value)}
                height={24}
                width={24}
                unoptimized
                className="max-w-full max-h-full object-contain"
              />
            </CardWrapper>
          )}
          <span>{String(value)}</span>
        </Row>
      ),
    },
    { header: 'Item Type', accessor: 'consumable_type' },
    { header: 'Item Label', accessor: 'item_label' },
    { header: 'Sport', accessor: 'sport_id' },
    { header: 'HSN Code', accessor: 'hsn_code' },
    {
      header: 'Status',
      accessor: 'is_status',
      render: (value) => <Chip className="p-0.5" label={value as string} />,
    },
    {
      header: 'Action Type',
      accessor: 'action_type',
      render: (value) => {
        const str = String(value);
        const label = str.charAt(0).toUpperCase() + str.slice(1);
        return <Chip className="p-0.5" label={label} />;
      },
    },
    ...(user?.user_level !== 2
      ? [
          {
            header: 'Request Status',
            accessor: 'status' as const,
            render: (value: unknown) => {
              const str = String(value);
              const label = str.charAt(0).toUpperCase() + str.slice(1);
              return <Chip className="p-0.5" label={label} />;
            },
          },
        ]
      : []),
  ];

  const tableData = requestData?.map((request) => {
    const consumableNull = request.consumable_type === null;

    return {
      ...request,
      sport_id: consumableNull ? null : sports.find((d) => d.id === request.sport_id)?.name || '-',
      hsn_code: consumableNull ? null : request.hsn_code || '-',
    };
  });

  const handleRequest = (id: number, status: 'approved' | 'rejected') => {
    setPendingAction({ id, status });
    setShowModal(true);
  };

  const handleConfirm = async () => {
    if (pendingAction) {
      try {
        const res = await dispatch(updateCategoryRequest(pendingAction)).unwrap();
        if (user?.user_level === 2) {
          dispatch(getCategoryRequest({ page: 1, size: 10 }));
          dispatch(getCategory());
        }
        setRequestMessage(res?.message || 'Request updated successfully');
        setShowConfirmationModal(true);
      } catch (error) {
        let apiMessage = 'Something went wrong';

        if (error instanceof Error) {
          apiMessage = error.message;
        } else if (typeof error === 'string') {
          apiMessage = error;
        }
        setRequestMessage(apiMessage);
        setShowErrorModal(true);
      }
    }
    setShowModal(false);
    setPendingAction(null);
  };

  const handleCancel = () => {
    setShowModal(false);
    setPendingAction(null);
  };

  const handlePageChange = (page: number) => {
    dispatch(getCategoryRequest({ page, size: 10 }));
  };

  const handleRecordsPerPageChange = (size: number) => {
    dispatch(getCategoryRequest({ page: 1, size }));
  };

  return (
    <>
      <NotificationModal
        show={showModal}
        cancelText="Cancel"
        onClose={handleCancel}
        onCancel={handleCancel}
        onConfirm={handleConfirm}
        {...modalConfig}
      />
      <NotificationModal
        type="success"
        show={showConfirmationModal}
        onConfirm={() => setShowConfirmationModal(false)}
        onClose={() => setShowConfirmationModal(false)}
        onCancel={() => setShowConfirmationModal(false)}
        message={requestMessage}
      />
      <NotificationModal
        type="wrong"
        show={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        onCancel={() => setShowErrorModal(false)}
        message={requestMessage}
      />
      <Typography variant="base">
        {user?.user_level === 2 ? 'Category Approval Requests' : 'Category Requests'}
      </Typography>

      {!fetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : (
        <>
          <Table
            showActions
            columns={columns}
            data={tableData}
            onApprove={
              user?.user_level === 2 ? (row) => handleRequest(row.id, 'approved') : undefined
            }
            onReject={
              user?.user_level === 2 ? (row) => handleRequest(row.id, 'rejected') : undefined
            }
            className="my-3"
          />

          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            onPageChange={handlePageChange}
            recordsPerPage={total}
            onRecordsPerPageChange={handleRecordsPerPageChange}
          />
        </>
      )}

      {fetched && !requestData.length && (
        <NoContent
          icon="SearchingIcon"
          title="No Category Request found"
          subtitle="There are no category request from any DSO at the moment."
        />
      )}
    </>
  );
};

export default CategoryRequestTable;
