import { fetchInventoryManager } from '@/services/inventoryManagerService';
import { UserGetDataResponse } from '@/types/user';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

interface InventoryManagerList {
  inventoryManagerList: UserGetDataResponse[];
  loading: boolean;
  error: string | null;
}

const initialState: InventoryManagerList = {
  inventoryManagerList: [],
  loading: false,
  error: null,
};

export const getInventoryManager = createAsyncThunk<
  UserGetDataResponse[],
  void,
  { rejectValue: string }
>('/user?category_id=2', async (_, { rejectWithValue }) => {
  try {
    const res = await fetchInventoryManager();
    return res?.data ?? [];
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue((error.response?.data as string) || error.message);
  }
});

const inventoryManagerSlice = createSlice({
  name: 'inventoryManager',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getInventoryManager.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getInventoryManager.fulfilled, (state, action) => {
        state.loading = false;
        state.inventoryManagerList = action.payload;
      })
      .addCase(getInventoryManager.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch inventory managers';
      });
  },
});

export default inventoryManagerSlice.reducer;
