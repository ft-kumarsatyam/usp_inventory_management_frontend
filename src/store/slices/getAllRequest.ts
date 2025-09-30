import { fetchRequest } from '@/services/requestService';
import { FetchRequestParams, FetchRequestResponse } from '@/types/request';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

interface FilterState {
  search: string;
  status: string;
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
    status: '',
    page: 1,
    limit: 10,
  },
  requestFetched: false,
  limit: 0,
};

export const getRequests = createAsyncThunk<
  FetchRequestResponse,
  FetchRequestParams,
  { rejectValue: string }
>('/item-request/all-requests/', async (params, { rejectWithValue }) => {
  try {
    return await fetchRequest(params);
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(
      error.response?.data?.message || error.message || 'Failed to fetch request'
    );
  }
});

const requestSlice = createSlice({
  name: 'request',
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
    setSelectStatus: (state, action: PayloadAction<string>) => {
      state.filters.status = action.payload;
      state.filters.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRequests.fulfilled, (state, action: PayloadAction<FetchRequestResponse>) => {
        state.loading = false;
        state.requests = action.payload;
        state.requestFetched = true;
      })
      .addCase(getRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unknown error occurred';
        state.requestFetched = true;
      });
  },
});

export const { setSearchQuery, setSelectStatus, setPage, setLimit } = requestSlice.actions;

export default requestSlice.reducer;
