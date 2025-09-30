import { updateWarehouseRequestStatus } from '@/services/warehouseService';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

type WarehouseState = {
  loading: boolean;
  error: string | null;
  success: boolean;
};

const initialState: WarehouseState = {
  loading: false,
  error: null,
  success: false,
};

export const updateWarehouseRequest = createAsyncThunk(
  'warehouse/request/updateStatus',
  async ({ id, status }: { id: number; status: 'approved' | 'rejected' }, { rejectWithValue }) => {
    try {
      const res = await updateWarehouseRequestStatus(id, status);
      return res;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const updateWarehouseRequestSlice = createSlice({
  name: 'warehouseRequest',
  initialState,
  reducers: {
    resetWarehouseRequestState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateWarehouseRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateWarehouseRequest.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateWarehouseRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = false;
      });
  },
});

export const { resetWarehouseRequestState } = updateWarehouseRequestSlice.actions;
export default updateWarehouseRequestSlice.reducer;
