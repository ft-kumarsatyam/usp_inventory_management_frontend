'use client';

import { CardWrapper, Column, Row, Typography } from '@/components';
import { useAppSelector } from '@/store/hooks';
import Image from 'next/image';

const ProfileCard = () => {
  const { user } = useAppSelector((state) => state.profile);

  const getValue = (val?: string | number | null) => (val ? val : '-');

  const profileFields = [
    { label: 'Full Name', value: user?.name },
    { label: 'Display Name', value: user?.name },
    { label: 'Gender', value: '-' },
    { label: 'Phone No.', value: user?.phone },
    { label: 'Country', value: '-' },
    { label: 'State', value: '-' },
    { label: 'Language', value: '-' },
    {
      label: 'Time Zone',
      value: '-',
    },
  ];

  return (
    <CardWrapper>
      <Row className="justify-start gap-3 mb-10">
        <Image src="/hero.png" width={80} height={80} alt="profile-image" />
        <Column>
          <Typography variant="xl">{getValue(user?.name)}</Typography>
          <Typography variant="base" color="text-stone">
            {getValue(user?.email)}
          </Typography>
        </Column>
      </Row>

      <Column className="space-y-6">
        <Row className="grid grid-cols-3 gap-8">
          {profileFields.map((field, idx) => (
            <Column key={idx} className="flex-1">
              <Typography variant="xs" className="text-stone">
                {field.label}
              </Typography>
              <Typography variant="sm">{getValue(field.value)}</Typography>
            </Column>
          ))}
        </Row>
      </Column>
    </CardWrapper>
  );
};

export default ProfileCard;
