// store/slices/districtWiseInventorySlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import {
  fetchDistrictInventory,
  FetchDistrictWiseInventoryParams,
  FetchDistrictWiseInventoryResponse,
} from '@/services/inventory';

interface FilterState {
  page: number;
  limit: number;
  search?: string;
  district_id?: number;
}

interface DistrictInventoryState {
  districtInventory: FetchDistrictWiseInventoryResponse | null;
  loading: boolean;
  error: string | null;
  filters: FilterState;
  requestFetched: boolean;
}

const initialState: DistrictInventoryState = {
  districtInventory: null,
  loading: false,
  error: null,
  filters: {
    page: 1,
    limit: 10,
    search: '',
  },
  requestFetched: false,
};

export const getDistrictInventory = createAsyncThunk<
  FetchDistrictWiseInventoryResponse,
  FetchDistrictWiseInventoryParams,
  { rejectValue: string }
>('inventory/district_wise_inventory', async (params, { rejectWithValue }) => {
  try {
    const response = await fetchDistrictInventory(params);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch district wise inventory');
  }
});

const districtWiseInventorySlice = createSlice({
  name: 'districtWiseInventory',
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<number>) => {
      state.filters.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.filters.limit = action.payload;
      state.filters.page = 1;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.filters.search = action.payload;
      state.filters.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDistrictInventory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDistrictInventory.fulfilled, (state, action) => {
        state.loading = false;
        state.districtInventory = action.payload;
        state.requestFetched = true;
      })
      .addCase(getDistrictInventory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unknown error occurred';
        state.requestFetched = true;
      });
  },
});

export const { setPage, setLimit, setSearchQuery } = districtWiseInventorySlice.actions;
export default districtWiseInventorySlice.reducer;
