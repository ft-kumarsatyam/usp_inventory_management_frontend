import api from '@/lib/api';
import { ProfileApiResponse } from '@/types/profile';
import { AxiosError } from 'axios';

export const fetchUserProfile = async (): Promise<ProfileApiResponse> => {
  try {
    const res = await api.get<ProfileApiResponse>('/auth/profile');
    return res.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;

    // Custom error message from backend or fallback
    const message = err.response?.data?.message || err.message || 'Failed to fetch profile';

    // Optional: You could log this or send to monitoring tool here
    console.error('[Profile API Error]:', message);

    // Re-throw so slice/thunk can handle it via rejectWithValue
    throw new Error(message);
  }
};
