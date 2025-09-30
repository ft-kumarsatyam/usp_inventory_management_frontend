import {
  FetchWarehouseSubCategoryStatsResponse,
  warehouseSubCategoryStatsByIdService,
} from '@/services/warehouseService';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

interface WarehouseSubCategoryStatsState {
  data: FetchWarehouseSubCategoryStatsResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: WarehouseSubCategoryStatsState = {
  data: null,
  loading: false,
  error: null,
};

// 👇 payload should be an object with both IDs
export const getWarehouseSubCategoryStatsSlice = createAsyncThunk<
  FetchWarehouseSubCategoryStatsResponse,
  { warehouseId: number; subCategoryId: number }
>(
  'warehouseSubCategoryStats/fetch',
  async ({ warehouseId, subCategoryId }, { rejectWithValue }) => {
    try {
      const response = await warehouseSubCategoryStatsByIdService(warehouseId, subCategoryId);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error.message || 'Failed to fetch stats');
    }
  }
);

const warehouseSubCategoryStatsSlice = createSlice({
  name: 'warehouseSubCategoryStats',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getWarehouseSubCategoryStatsSlice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWarehouseSubCategoryStatsSlice.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getWarehouseSubCategoryStatsSlice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default warehouseSubCategoryStatsSlice.reducer;
