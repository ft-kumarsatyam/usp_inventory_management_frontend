'use client';

import { Button, CardWrapper, Loader, NoContent, Row, Table, Typography } from '@/components';
import { exportAllRequest } from '@/services/requestService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getIssuedItemRequest } from '@/store/slices/getIssuedItemRequest';
import { FetchRequestParams } from '@/types/request';
import { isEqual } from 'lodash';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type IssueItem = {
  id: string;
  requestId: string;
  issuedTo: string;
  quantity: string | number;
  issueDate: string;
  returnDate: string;
};

const RecentlyIssuedTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [selectedRequestIds, setSelectedRequestIds] = useState<string[]>([]);
  const { requests, filters, requestFetched } = useAppSelector(
    (state) => state.getIssuedItemRequest
  );
  const { user } = useAppSelector((state) => state.profile);
  const columns: { header: string; accessor: keyof IssueItem }[] = [
    { header: 'Issued To', accessor: 'issuedTo' },
    { header: 'Issue Date', accessor: 'issueDate' },
    { header: 'Return Date', accessor: 'returnDate' },
    { header: 'Items', accessor: 'quantity' },
  ];
  const tableData = requests?.data?.data?.map((itemRequest) => {
    return {
      id: itemRequest?.id,
      requestId: itemRequest?.requestId,
      issuedTo: itemRequest?.requestedBy?.name ?? itemRequest?.requestedByDso?.name ?? '-',
      quantity: itemRequest?.requestItems?.allocated_quantity ?? '-',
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

  useEffect(() => {
    if (user?.category_id === 2) {
      const payload: FetchRequestParams = {
        item_status: 'requested',
        page: 1,
        limit: 5,
      };

      dispatch(getIssuedItemRequest(payload));
    }
  }, [dispatch, filters.page, filters.limit, user?.category_id]);
  return (
    <>
      {user?.user_level === 3 && user?.category_id === 2 && (
        <CardWrapper className="w-full lg:flex-3">
          {/* IssueItem Data Inventory Card */}
          <Row className="mb-3">
            <Typography weight="medium">Recently Issued</Typography>
            {tableData?.length > 0 && (
              <Row className="gap-2">
                <Button
                  size="xs"
                  text="Export"
                  variant="ghost"
                  icon="Download01Icon"
                  onClick={handleExport}
                />
                <Button size="xs" text="View All" variant="ghost" navigateTo="/orders-&-returns" />
              </Row>
            )}
          </Row>

          {!requestFetched ? (
            <Row className="justify-center min-h-80">
              <Loader />
            </Row>
          ) : tableData?.length ? (
            <Table
              columns={columns}
              data={tableData}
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
              showActions
            />
          ) : (
            <Row className="items-center justify-center mt-15">
              <NoContent
                icon="PackageDeliveredIcon"
                title="No Issued Items Found"
                subtitle="There are currently no items that have been issued to any user."
              />
            </Row>
          )}
        </CardWrapper>
      )}
    </>
  );
};

export default RecentlyIssuedTable;
