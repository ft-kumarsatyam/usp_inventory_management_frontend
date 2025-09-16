'use client';
import { Row } from '@/components';
import RecentlyIssuedTable from './RecentlyIssuedTable';
import UpcomingReturnTable from './UpcomingReturnTable';
import { useAppSelector } from '@/store/hooks';

const ImTable = () => {
  const { user } = useAppSelector((state) => state.profile);
  return (
    <>
      {user?.user_level === 3 && user?.category_id === 2 && (
        <Row className="flex flex-wrap items-stretch gap-3 mt-5">
          <RecentlyIssuedTable />
          <UpcomingReturnTable />
        </Row>
      )}
    </>
  );
};

export default ImTable;
