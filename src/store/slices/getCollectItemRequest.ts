import { fetchRequest } from '@/services/requestService';
import { FetchRequestParams, FetchRequestResponse } from '@/types/request';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

interface FilterState {
  page: number;
  limit: number;
}

interface RequestState {
  requests: FetchRequestResponse;
  loading: boolean;
  error: string | null;
  filters: FilterState;
  requestFetched: boolean;
  limit: number;
}

const initialState: RequestState = {
  requests: {
    data: {
      data: [],
      pagination: {
        totalRequests: 0,
        currentPage: 0,
        perPage: 0,
        totalPages: 0,
      },
    },
  },
  loading: false,
  error: null,
  filters: {
    page: 1,
    limit: 10,
  },
  requestFetched: false,
  limit: 0,
};

export const getCollectItemRequest = createAsyncThunk<
  FetchRequestResponse,
  Omit<FetchRequestParams, 'status'>,
  { rejectValue: string }
>('collectItemRequests/fetch', async (params, { rejectWithValue }) => {
  try {
    return await fetchRequest({ ...params, item_status: 'issued' });
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(
      error.response?.data?.message || error.message || 'Failed to fetch request'
    );
  }
});

const collectItemRequestSlice = createSlice({
  name: 'collectItemRequests',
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
      .addCase(getCollectItemRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getCollectItemRequest.fulfilled,
        (state, action: PayloadAction<FetchRequestResponse>) => {
          state.loading = false;
          state.requests = action.payload;
          state.requestFetched = true;
        }
      )
      .addCase(getCollectItemRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unknown error occurred';
        state.requestFetched = true;
      });
  },
});

export const { setPage, setLimit } = collectItemRequestSlice.actions;
export default collectItemRequestSlice.reducer;
