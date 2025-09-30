import { fetchRequest } from '@/services/requestService';
import { FetchRequestParams, FetchRequestResponse } from '@/types/request';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

interface FilterState {
  search: string;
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
    search: '',
    page: 1,
    limit: 10,
  },
  requestFetched: false,
  limit: 0,
};

export const getReviewRequests = createAsyncThunk<
  FetchRequestResponse,
  Omit<FetchRequestParams, 'status'>,
  { rejectValue: string }
>('reviewRequests/fetch', async (params, { rejectWithValue }) => {
  try {
    return await fetchRequest({ ...params, status: 'in_review' });
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(
      error.response?.data?.message || error.message || 'Failed to fetch request'
    );
  }
});

const reviewRequestSlice = createSlice({
  name: 'reviewRequests',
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
      .addCase(getReviewRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getReviewRequests.fulfilled,
        (state, action: PayloadAction<FetchRequestResponse>) => {
          state.loading = false;
          state.requests = action.payload;
          state.requestFetched = true;
        }
      )
      .addCase(getReviewRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unknown error occurred';
        state.requestFetched = true;
      });
  },
});

export const { setSearchQuery, setPage, setLimit } = reviewRequestSlice.actions;
export default reviewRequestSlice.reducer;
