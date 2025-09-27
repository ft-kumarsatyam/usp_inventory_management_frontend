// services/userService.ts
import api from '@/lib/api';
import { UserInput, FetchUsersParams, FetchUsersResponse } from '@/types/user';

// Create user
export const createUser = async (userData: UserInput): Promise<UserInput> => {
  try {
    const res = await api.post<UserInput>('/user', userData);
    console.log('User created:', res.data);
    return res.data;
  } catch (err) {
    console.error('Create user failed', err);
    throw err;
  }
};

//Get Users
export const fetchUsers = async (params: FetchUsersParams): Promise<FetchUsersResponse> => {
  try {
    const res = await api.get('/user', { params });
    return res.data.data;
  } catch (err) {
    console.error('Fetch users failed:', err);
    throw err;
  }
};

// Delete users
export const deleteUser = async (ids: number[]): Promise<void> => {
  try {
    await api.delete('/user', { data: { ids } });
    console.log('Deleted users:', ids);
  } catch (err) {
    console.error('Failed to delete users:', err);
    throw err;
  }
};

// Update user
export const updateUser = async (userId: number, data: Partial<UserInput>): Promise<void> => {
  try {
    await api.put(`/user/${userId}`, data);
    console.log(`User ${userId} updated`);
  } catch (err) {
    console.error(`Failed to update user ${userId}:`, err);
    throw err;
  }
};

// export data csv format service for user
export const exportUsers = async ({
  search,
  district_id,
  category_id,
  ids,
}: {
  search?: string | number;
  district_id?: string | number;
  category_id?: string | number;
  ids?: string;
}) => {
  try {
    const res = await api.get('/user/export_users', {
      params: { search, district_id, category_id, ids },
      responseType: 'blob',
    });
    return res.data;
  } catch (err) {
    console.error('Error exporting users', err);
    throw err;
  }
};

// Get user request
export const fetchRequestUsers = async (params: FetchUsersParams): Promise<FetchUsersResponse> => {
  try {
    const res = await api.get('/user/request', { params });
    return res.data.data;
  } catch (err) {
    console.error('Fetch request users failed:', err);
    throw err;
  }
};

// update user request staus
export const updateUserRequestStatus = async (id: number, status: 'approved' | 'rejected') => {
  try {
    const payload = { status };
    const res = await api.put(`/user/request/${id}`, payload);
    return res.data;
  } catch (err) {
    console.error('update user request status', err);
  }
};
