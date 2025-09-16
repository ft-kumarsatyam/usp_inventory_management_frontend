'use client';
import { useEffect, useState } from 'react';
import { Button, CardWrapper, Chip, Loader, NoContent, Row, Table, Typography } from '@/components';
import { exportAllRequest } from '@/services/requestService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getIssuedItemRequest } from '@/store/slices/getIssuedItemRequest';
import { FetchRequestParams } from '@/types/request';
import { useRouter } from 'next/navigation';
import { isEqual } from 'lodash';

type UpcomingReturnRow = {
  id: string;
  requestId: string;
  issuedTo: string;
  department: string;
  quantity: string | number;
  duration: string;
  issueDate: string;
  returnDate: string;
  daysLeft: string;
};

// const issueItemData: IssueItem[] = [
//   {
//     id: 1,
//     issuedTo: 'Rahul Maan',
//     issuedDate: '13 Jan 2025',
//     returnDate: '12 Nov 2024',
//     daysLeft: '8Days',
//     items: 40,
//   },
//   {
//     id: 2,
//     issuedTo: 'Neha',
//     issuedDate: '13 Jan 2025',
//     returnDate: '18 Nov 2024',
//     daysLeft: '8Days',
//     items: 40,
//   },
//   {
//     id: 3,
//     issuedTo: 'Sneh',
//     issuedDate: '13 Jan 2025',
//     returnDate: '10 Nov 2024',
//     daysLeft: '8Days',
//     items: 40,
//   },
//   {
//     id: 4,
//     issuedTo: ' Mohan',
//     issuedDate: '13 Jan 2025',
//     returnDate: '12 Nov 2024',
//     daysLeft: '8Days',
//     items: 40,
//   },
//   {
//     id: 5,
//     issuedTo: 'Sonal',
//     issuedDate: '13 Jan 2025',
//     returnDate: '12 Nov 2024',
//     daysLeft: '8Days',
//     items: 40,
//   },
// ];

const UpcomingReturnTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [selectedRequestIds, setSelectedRequestIds] = useState<string[]>([]);
  const { requests, requestFetched } = useAppSelector((state) => state.getIssuedItemRequest);
  const { user } = useAppSelector((state) => state.profile);
  // const columns: { header: string; accessor: keyof IssueItem }[] = [
  //   { header: 'Issued To', accessor: 'issuedTo' },
  //   { header: 'Issue Date', accessor: 'issuedDate' },
  //   { header: 'Return Date', accessor: 'returnDate' },
  //   { header: 'Days Left', accessor: 'daysLeft' },
  //   { header: 'Items', accessor: 'items' },
  // ];
  const columns: { header: string; accessor: keyof UpcomingReturnRow }[] = [
    { header: 'Issued To', accessor: 'issuedTo' },
    { header: 'Issue Date', accessor: 'issueDate' },
    { header: 'Return Date', accessor: 'returnDate' },
    { header: 'Days Left', accessor: 'daysLeft' },
    { header: 'Items', accessor: 'quantity' },
  ];

  useEffect(() => {
    if (user?.category_id === 2) {
      const payload: FetchRequestParams = {
        item_status: 'requested',
        page: 1,
        limit: 5,
      };

      dispatch(getIssuedItemRequest(payload));
    }
  }, [dispatch, user?.category_id]);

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
      issuedTo: itemRequest?.requestedBy?.name ?? itemRequest?.requestedByDso?.name ?? '-',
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
    <>
      {user?.user_level === 3 && user?.category_id === 2 && (
        <CardWrapper className="w-full lg:flex-3">
          {/* IssueItem Data Inventory Card */}
          <Row className="mb-3">
            <Typography weight="medium">Upcoming Returns</Typography>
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

export default UpcomingReturnTable;
