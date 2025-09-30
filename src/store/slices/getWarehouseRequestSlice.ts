import {
  fetchWarehouseRequest,
  FetchWarehouseRequestParams,
  FetchWarehouseRequestResponse,
  WarehouseApiResponse,
} from '@/services/warehouseService';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
interface FilterState {
  page: number;
  limit: number;
}
type WarehouseRequestState = {
  warehouseRequests: {
    data: WarehouseApiResponse[] | null;
    total_count: number;
    total_pages: number;
    current_page: number;
    limit: number;
  };
  loading: boolean;
  error: string | null;
  filters: FilterState;
  warehouseRequestFetched: boolean;
};

const initialState: WarehouseRequestState = {
  warehouseRequests: {
    data: [],
    total_count: 0,
    total_pages: 0,
    limit: 0,
    current_page: 1,
  },
  loading: false,
  filters: {
    page: 1,
    limit: 10,
  },
  error: null,
  warehouseRequestFetched: false,
};

export const getWarehouseRequest = createAsyncThunk<
  FetchWarehouseRequestResponse,
  FetchWarehouseRequestParams,
  { rejectValue: string }
>('warehouse/request', async (params, { rejectWithValue }) => {
  try {
    return await fetchWarehouseRequest(params);
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(
      error.response?.data?.message || error.message || 'Failed to fetch warehouse request'
    );
  }
});

const warehouseRequestSlice = createSlice({
  name: 'warehouseRequest',
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<number>) => {
      state.filters.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.filters.limit = action.payload;
      state.filters.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getWarehouseRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWarehouseRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.warehouseRequests = {
          data: action.payload.data,
          total_count: action.payload.total,
          total_pages: action.payload.total_pages,
          current_page: action.payload.current_page,
          limit: action.payload.limit,
        };
        state.warehouseRequestFetched = true;
      })

      .addCase(getWarehouseRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unknown error';
        state.warehouseRequestFetched = true;
      });
  },
});
export const { setLimit, setPage } = warehouseRequestSlice.actions;
export default warehouseRequestSlice.reducer;
