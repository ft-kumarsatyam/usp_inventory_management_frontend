// redux/inventorySlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import { fetchItemStats } from '@/services/inventory';

type ItemCountResponse = {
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

type ItemCountState = {
  itemCountState: ItemCountResponse;
  loading: boolean;
  error: string | null;
  fetched: boolean;
};

const initialState: ItemCountState = {
  itemCountState: {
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

export const getItemCount = createAsyncThunk<ItemCountResponse, void, { rejectValue: string }>(
  'inventory/get_items_count_for_all_items',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetchItemStats();
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error.message || 'Failed to fetch item count');
    }
  }
);

const itemCountSlice = createSlice({
  name: 'itemCountDashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getItemCount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getItemCount.fulfilled, (state, action) => {
        state.loading = false;
        state.itemCountState = action.payload;
        state.fetched = true;
      })
      .addCase(getItemCount.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Unknown error');
        state.fetched = true;
      });
  },
});
export default itemCountSlice.reducer;
