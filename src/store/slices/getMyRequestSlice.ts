import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  getMyRequests,
  MyRequestsResponse,
  FetchMyRequestsParams,
  MyRequest,
  Pagination,
} from '@/services/endUserService';
import { AxiosError } from 'axios';

interface MyRequestsState {
  data: MyRequest[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  page: number;
  limit: number;
  requestFetched: boolean;
}

const initialState: MyRequestsState = {
  data: [],
  pagination: null,
  loading: false,
  error: null,
  page: 1,
  limit: 10,
  requestFetched: false,
};

export const fetchMyRequests = createAsyncThunk<
  MyRequestsResponse['data'],
  FetchMyRequestsParams,
  { rejectValue: string }
>('myRequests/fetchMyRequests', async (params, { rejectWithValue }) => {
  try {
    const res = await getMyRequests(params);
    return res.data;
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(
      error.response?.data?.message || error.message || 'Failed to fetch requests'
    );
  }
});

const myRequestsSlice = createSlice({
  name: 'myRequests',
  initialState,
  reducers: {
    resetMyRequests: () => initialState,
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.limit = action.payload;
      state.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchMyRequests.fulfilled,
        (state, action: PayloadAction<MyRequestsResponse['data']>) => {
          state.loading = false;
          state.data = action.payload.data;
          state.pagination = action.payload.pagination;
          state.requestFetched = true;
        }
      )
      .addCase(fetchMyRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
        state.requestFetched = true;
      });
  },
});

export const { resetMyRequests, setPage, setLimit } = myRequestsSlice.actions;
export default myRequestsSlice.reducer;
