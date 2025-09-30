import { fetchWarehouseItemStats } from '@/services/warehouseService';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

type FetchWarehouseItemStatsPayload = {
  warehouseId: number | string;
};

type WarehouseItemStatsResponse = {
  subCategoryId: string;
  totalResults: number;
  statusCounts: {
    'In use': number;
    'In stock': number;
    Lost: number;
    Scrap: number;
  };
  conditionCounts: {
    New: number;
    Used: number;
    Damaged: number;
  };
};

type WarehouseItemStatsState = {
  warehouseItemStatsState: WarehouseItemStatsResponse;
  loading: boolean;
  error: string | null;
  fetched: boolean;
};

const initialState: WarehouseItemStatsState = {
  warehouseItemStatsState: {
    subCategoryId: '',
    totalResults: 0,
    statusCounts: {
      'In use': 0,
      'In stock': 0,
      Lost: 0,
      Scrap: 0,
    },
    conditionCounts: {
      New: 0,
      Used: 0,
      Damaged: 0,
    },
  },
  loading: false,
  error: null,
  fetched: false,
};

export const getWarehouseItemStats = createAsyncThunk<
  WarehouseItemStatsResponse,
  FetchWarehouseItemStatsPayload
>('/warehouse/get_items_count/', async ({ warehouseId }, { rejectWithValue }) => {
  try {
    const response = await fetchWarehouseItemStats(Number(warehouseId));
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch warehouse items stats');
  }
});

const warehouseItemStatSlice = createSlice({
  name: 'warehouseItemStats',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getWarehouseItemStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWarehouseItemStats.fulfilled, (state, action) => {
        state.loading = false;
        state.warehouseItemStatsState = action.payload;
        state.fetched = true;
      })
      .addCase(getWarehouseItemStats.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Unknown error');
        state.fetched = true;
      });
  },
});

export default warehouseItemStatSlice.reducer;
