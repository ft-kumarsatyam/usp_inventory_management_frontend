'use client';
import { JSX, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  CardWrapper,
  Column,
  DetailCard,
  Input,
  NoContent,
  Row,
  Table,
  TextArea,
  Typography,
  NotificationModal,
  Icon,
} from '@/components';
import { getRequestById } from '@/store/slices/getRequestDetailById';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSearchParams } from 'next/navigation';
import { formatDate } from '@/lib/formatDate';
import { postFinalIssue } from '@/store/slices/finalIssueSlice';

type Item = {
  id: number;
  name: string;
  quantity: number;
  allocatedQuantity?: number | string;
  value: string | number;
  action: JSX.Element;
};

const IssueItemsDetails = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = Number(searchParams.get('issueItemId'));
  const dispatch = useAppDispatch();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [remark, setRemark] = useState('');
  const [errors, setErrors] = useState({
    fromDate: '',
    toDate: '',
    remark: '',
  });
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'wrong';
    message: string;
  }>({
    show: false,
    type: 'success',
    message: '',
  });

  const { data, requestFetched } = useAppSelector((state) => state.requestId);
  const columns: { header: string; accessor: keyof Item }[] = [
    { header: 'S.No.', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Quantity', accessor: 'quantity' },
    { header: 'Allocated Qty.', accessor: 'allocatedQuantity' },
    { header: 'Value', accessor: 'value' },
    { header: 'Action', accessor: 'action' },
  ];

  const ItemListData: Item[] =
    data?.requestItems?.map((item, i) => {
      const navigateUrl = `/orders-&-returns/issue-item/${data.requestId}?issueItemId=${item.request_id}&id=${item?.category_id}`;

      return {
        id: i + 1,
        name: item?.category?.category_name,
        quantity: item?.quantity,
        allocatedQuantity: `${item.allocated_count}/${item.quantity}`,
        value: `₹ ${item.allocated_value === 0 ? '00.00' : item.allocated_value.toFixed(2)}`,
        action:
          item.allocated_value > 0 ? (
            <Icon
              name="PencilEdit02Icon"
              className="cursor-pointer"
              onClick={() => router.push(navigateUrl)}
            />
          ) : (
            <Button
              className="rounded-lg border border-secondary py-1"
              variant="secondary"
              text="Add"
              navigateTo={navigateUrl}
            />
          ),
      };
    }) ?? [];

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
    { label: 'Remark By Admin', value: data?.remark_by_admin ?? 'N/A' },
  ];

  useEffect(() => {
    dispatch(getRequestById({ requestId }));
  }, [dispatch, requestId]);

  const handleFinalItemIssue = async () => {
    const newErrors = {
      fromDate: fromDate ? '' : 'From date is required',
      toDate: toDate ? '' : 'To date is required',
      remark: remark.trim() ? '' : 'Remark is required',
    };
    setErrors(newErrors);

    const hasError = Object.values(newErrors).some((err) => err);
    if (hasError) return;

    const payload = {
      from_date: fromDate,
      to_date: toDate,
      remark_by_inventory: remark,
    };
    await dispatch(postFinalIssue({ id: requestId, payload }))
      .unwrap()
      .then(() => {
        setNotification({
          show: true,
          type: 'success',
          message: 'Final issue request submitted successfully!',
        });
        setTimeout(() => {
          router.push('/orders-&-returns');
        }, 2000);
      })
      .catch(() => {
        setNotification({
          show: true,
          type: 'wrong',
          message: 'Something went wrong!',
        });
      });
  };

  return (
    <Column>
      <NotificationModal
        show={notification.show}
        title={notification.type === 'success' ? 'Success' : 'Error'}
        type={notification.type}
        message={notification.message}
        onClose={() =>
          setNotification((prev) => ({
            ...prev,
            show: false,
          }))
        }
      />
      <DetailCard
        status={data?.status ?? ''}
        requestId={data?.requestId ?? ''}
        columns={3}
        className="mb-4"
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
        <Typography variant="base">Requested Items</Typography>
        <Table columns={columns} data={ItemListData} className="mt-3" />
        {requestFetched && !ItemListData?.length && (
          <NoContent icon="CheckListIcon" title="No Requested item found in the given warehouse" />
        )}
        {!!data?.total_allocated_count && (
          <>
            <Row className="justify-end gap-5 my-5">
              <Typography
                color="text-stone"
                weight="normal"
                variant="xs"
                className="border-r pr-5 border-r-fog"
              >
                Total Item Added: {data?.total_allocated_count}/{data?.total_items}
              </Typography>
              <Typography weight="medium" variant="sm">
                Total Value: ₹{data?.total_allocated_value || 0}.00
              </Typography>
            </Row>
            <CardWrapper className="bg-cloud mt-3" noShadow noBorder>
              <Typography weight="medium" variant="base">
                Allocate Date
              </Typography>

              <Row className="gap-4 mt-3">
                <Input
                  id="fromDate"
                  className="bg-white"
                  label="From Date"
                  required
                  type="date"
                  value={fromDate}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFromDate(value);

                    if (value) setErrors((prev) => ({ ...prev, fromDate: '' }));

                    if (toDate && value > toDate) {
                      setToDate('');
                      setErrors((prev) => ({ ...prev, toDate: '' }));
                    }
                  }}
                  error={errors.fromDate}
                  min={new Date().toISOString().split('T')[0]}
                />

                <Input
                  id="toDate"
                  className="bg-white"
                  label="To Date"
                  required
                  type="date"
                  value={toDate}
                  onChange={(e) => {
                    const value = e.target.value;
                    setToDate(value);

                    if (!value) {
                      setErrors((prev) => ({ ...prev, toDate: 'To date is required' }));
                    } else if (fromDate && value < fromDate) {
                      setErrors((prev) => ({
                        ...prev,
                        toDate: 'To Date cannot be earlier than From Date',
                      }));
                    } else {
                      setErrors((prev) => ({ ...prev, toDate: '' }));
                    }
                  }}
                  error={errors.toDate}
                  min={fromDate || new Date().toISOString().split('T')[0]}
                  disabled={!fromDate}
                />
              </Row>

              <TextArea
                required
                labelClass="mt-3"
                className="bg-white"
                id="remark"
                label="Remark"
                value={remark}
                onChange={(e) => {
                  const value = e.target.value;
                  setRemark(value);

                  if (value.trim()) setErrors((prev) => ({ ...prev, remark: '' }));
                }}
                placeholder="Write remark here.."
                error={errors.remark}
              />
            </CardWrapper>
            <Row className="mt-3 justify-end gap-2">
              <Button className="px-7" variant="ghost" text="Cancel" />
              <Button className="px-4" text="Issue Items" onClick={handleFinalItemIssue} />
            </Row>
          </>
        )}
      </CardWrapper>
    </Column>
  );
};

export default IssueItemsDetails;
