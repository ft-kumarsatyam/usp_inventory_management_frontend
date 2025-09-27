import api from '@/lib/api';

export interface FetchSportsResponse {
  id: number;
  name: string;
}

export const fetchAllSports = async (name?: string): Promise<FetchSportsResponse[]> => {
  try {
    const res = await api.get('/common/get_all_sports', {
      params: name ? { name } : {},
    });
    return res.data.data;
  } catch (err) {
    console.error('Fetch sports failed:', err);
    throw err;
  }
};
