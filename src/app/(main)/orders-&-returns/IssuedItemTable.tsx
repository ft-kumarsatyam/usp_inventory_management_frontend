'use client';

import { useEffect, useState } from 'react';
import {
  Button,
  CardWrapper,
  Chip,
  Loader,
  NoContent,
  Pagination,
  Row,
  Table,
  Typography,
} from '@/components';
import { exportAllRequest } from '@/services/requestService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useRouter } from 'next/navigation';
import { FetchRequestParams } from '@/types/request';
import { isEqual } from 'lodash';
import { getIssuedItemRequest, setLimit, setPage } from '@/store/slices/getIssuedItemRequest';

type AllRequest = {
  id: number;
  requestId: string;
  requestBy: string;
  department: string;
  quantity: string;
  duration: string;
  issueDate: string;
  returnDate: string;
  daysLeft: string;
};

const IssuedItemTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [selectedRequestIds, setSelectedRequestIds] = useState<string[]>([]);
  const { requests, filters, requestFetched } = useAppSelector(
    (state) => state.getIssuedItemRequest
  );
  const { user } = useAppSelector((state) => state.profile);

  const columns: { header: string; accessor: keyof AllRequest }[] = [
    { header: 'Request ID', accessor: 'requestId' },
    { header: 'Requested By', accessor: 'requestBy' },
    { header: 'Department', accessor: 'department' },
    { header: 'Issued Qt.', accessor: 'quantity' },
    { header: 'Duration', accessor: 'duration' },
    { header: 'Issue Date', accessor: 'issueDate' },
    { header: 'Return Date', accessor: 'returnDate' },
    { header: 'Days Left', accessor: 'daysLeft' },
  ];

  useEffect(() => {
    if (user?.category_id === 2) {
      const payload: FetchRequestParams = {
        item_status: 'requested',
        page: filters.page,
        limit: filters.limit,
      };

      dispatch(getIssuedItemRequest(payload));
    }
  }, [dispatch, filters.page, filters.limit, user?.category_id]);

  const tableData = requests?.data?.data?.map((itemRequest) => {
    const daysLeftNum = Number(itemRequest?.days_left) || 0;

    let chipColor = 'text-success bg-success/10 p-1';
    if (daysLeftNum <= 3) {
      chipColor = 'text-alert bg-alert/10 p-1';
    } else if (daysLeftNum >= 4 && daysLeftNum <= 10) {
      chipColor = 'text-warning bg-warning/10 p-1';
    }

    const daysLabel = daysLeftNum === 1 ? `${daysLeftNum} Day` : `${daysLeftNum} Days`;

    return {
      id: itemRequest?.id,
      requestId: itemRequest?.requestId,
      requestBy: itemRequest?.requestedBy?.name ?? itemRequest?.requestedByDso?.name ?? '-',
      department: '-',
      quantity: itemRequest?.requestItems?.allocated_quantity ?? '-',
      duration:
        itemRequest?.duration === 1
          ? `${itemRequest.duration} Day`
          : `${itemRequest.duration} Days`,
      issueDate: itemRequest?.from_date
        ? new Date(itemRequest.from_date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
          })
        : '-',
      returnDate: itemRequest?.to_date
        ? new Date(itemRequest.to_date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
          })
        : '-',
      daysLeft: <Chip label={daysLabel} className={chipColor} />,
    };
  });

  const handleExport = async () => {
    try {
      const ids = selectedRequestIds.length > 0 ? selectedRequestIds.join(',') : undefined;
      const res = await exportAllRequest({ ids });
      const blob = res instanceof Blob ? res : new Blob([res], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Request_All.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export Failed', e);
    }
  };

  return (
    <CardWrapper className="my-5">
      <Row>
        <Typography variant="base">Issued Items</Typography>
        <Button
          size="xs"
          text="Export"
          variant="ghost"
          icon="Download01Icon"
          onClick={handleExport}
        />
      </Row>

      {!requestFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : (
        !!tableData?.length && (
          <Table
            showActions
            columns={columns}
            data={tableData}
            className="my-3"
            withCheckbox
            onView={(row) => {
              router.push(`/orders-&-returns/issued-item?issuedItemId=${row?.id}`);
            }}
            onSelectionChange={(selected) => {
              const selectedIds = selected.map((row) => row.id);
              if (!isEqual(selectedRequestIds, selectedIds)) {
                setSelectedRequestIds(selectedIds);
              }
            }}
          />
        )
      )}

      {requestFetched && !tableData?.length && (
        <NoContent
          icon="PackageDeliveredIcon"
          title="No Issued Items Found"
          subtitle="There are currently no items that have been issued to any user."
        />
      )}

      <Pagination
        totalPages={requests?.data?.pagination?.totalPages}
        currentPage={filters?.page}
        onPageChange={(page) => dispatch(setPage(page))}
        onRecordsPerPageChange={(limit) => dispatch(setLimit(limit))}
        recordsPerPage={requests?.data?.pagination?.totalRequests}
      />
    </CardWrapper>
  );
};

export default IssuedItemTable;
