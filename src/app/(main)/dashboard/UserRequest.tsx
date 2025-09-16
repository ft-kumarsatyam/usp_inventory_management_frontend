'use client';
import React, { useEffect } from 'react';
import { Button, CardWrapper, Row, Typography } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getUpcomingReturnDetailsThunk } from '@/store/slices/upcomingReturnSlice';

const UserRequest = () => {
  const dispatch = useAppDispatch();
  const { data } = useAppSelector((state) => state.getMyRequest);
  const { data: info } = useAppSelector((state) => state.upcomingReturnData);

  useEffect(() => {
    dispatch(getUpcomingReturnDetailsThunk());
  }, [dispatch]);

  return (
    <>
      <Row className="justify-start gap-2">
        <CardWrapper className="w-full p-2.5">
          <Typography className="text-stone">Raise A Request</Typography>
          <Button
            text="Raise A Request"
            navigateTo="/raise-request/items"
            disabled={data?.[0]?.item_status === 'requested' || data?.[0]?.item_status === 'issued'}
            className={`text-nowrap my-3 ${data?.[0]?.item_status === 'requested' || data?.[0]?.item_status === 'issued' ? 'bg-secondary/40 cursor-not-allowed hover:bg-secondary/40' : 'bg-secondary'}`}
          />
          <Typography variant="xs" weight="normal" className="text-stone">
            You can raise items/equipment requests to Admin
          </Typography>
        </CardWrapper>
        {info && Object.keys(info).length > 0 && info.upcoming_return && (
          <CardWrapper className="p-2.5 w-full">
            <Typography className="text-stone">Upcoming Returns</Typography>
            <Row className="justify-start gap-3 my-2">
              <Button
                className={
                  'text-alert border border-alert/20 bg-alert/10 p-2 hover:bg-alert/10 cursor-auto'
                }
                iconClassName="m-0"
                iconSize={22}
                variant="ghost"
                icon="DateTimeIcon"
              />
              <Typography variant="lg" weight="medium" className="text-gray-900">
                {info.upcoming_return} {info?.upcoming_return === 1 ? 'Day' : 'Days'} Remaining
              </Typography>
            </Row>
            <Typography weight="normal" className="text-gray-900">
              #{info.requestId} Items Return to {info.district_name.name}
            </Typography>
          </CardWrapper>
        )}
      </Row>
    </>
  );
};

export default UserRequest;
