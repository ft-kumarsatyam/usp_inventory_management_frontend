'use client';
import { Dropdown } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getDistricts } from '@/store/slices/getDistrictSlice';
import { useEffect } from 'react';

type DistrictsDropdownProps = {
  districtValue: number | string;
  setDistrictValue: (value: number | string) => void;
};

const DistrictsDropdown = ({ districtValue, setDistrictValue }: DistrictsDropdownProps) => {
  //   const [districtValue, setDistrictValue] = useState<string>('');
  const dispatch = useAppDispatch();
  const { districts } = useAppSelector((state) => state.districts);
  const { user } = useAppSelector((state) => state.profile);

  useEffect(() => {
    if (user?.user_level === 2) {
      dispatch(getDistricts());
    }
  }, [dispatch, user?.user_level]);

  return (
    <Dropdown
      id="district_id"
      placeholder="Select District"
      options={districts.map((district) => ({
        label: district.name,
        value: district.id.toString(),
      }))}
      value={districtValue.toString()}
      onChange={(val) => setDistrictValue(val)}
      className="max-w-1/4"
    />
  );
};

export default DistrictsDropdown;
