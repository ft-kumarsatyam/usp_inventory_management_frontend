import api from '@/lib/api';

export interface FetchDistrictResponse {
  id: number;
  name: string;
  state_id: number;
  state_code: string;
}

export const fetchDistrict = async (search?: string): Promise<FetchDistrictResponse[]> => {
  try {
    const res = await api.get('/district', {
      params: search ? { search } : {},
    });
    return res.data.data;
  } catch (err) {
    console.error('fetch district failed:', err);
    return [];
  }
};
