import { fetchWarehouseWithId, WarehouseApiResponse } from '@/services/warehouseService';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

type FetchWarehousePayload = {
  warehouseId: number | string;
};

type WarehouseState = {
  data: WarehouseApiResponse | null;
  loading: boolean;
  error: string | null;
  warehouseFetched: boolean;
};

const initialState: WarehouseState = {
  data: null,
  loading: false,
  error: null,
  warehouseFetched: false,
};

export const getWarehouseIdSlice = createAsyncThunk<
  WarehouseApiResponse,
  FetchWarehousePayload,
  { rejectValue: string }
>('warehouse/fetch', async ({ warehouseId }, { rejectWithValue }) => {
  try {
    const response = await fetchWarehouseWithId(warehouseId);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch warehouse items');
  }
});

const warehouseIdSlice = createSlice({
  name: 'warehouseId',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getWarehouseIdSlice.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.data = null;
      })
      .addCase(getWarehouseIdSlice.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.warehouseFetched = true;
      })
      .addCase(getWarehouseIdSlice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unknown error';
        state.warehouseFetched = true;
      });
  },
});

export default warehouseIdSlice.reducer;
