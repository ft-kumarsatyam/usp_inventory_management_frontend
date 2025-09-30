import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  CategoryRequest,
  CategoryRequestResponse,
  fetchCategoryRequest,
  FetchCategoryRequestParams,
} from '@/services/categoryRequestService';
import { AxiosError } from 'axios';

// Async thunk
export const getCategoryRequest = createAsyncThunk<
  CategoryRequestResponse,
  FetchCategoryRequestParams | undefined,
  { rejectValue: string }
>('categoryRequest/fetch', async (params, { rejectWithValue }) => {
  try {
    const res = await fetchCategoryRequest(params);
    if (!res) {
      return rejectWithValue('No response from server');
    }
    return res;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue((error.response?.data as string) || error.message);
  }
});

// Slice state
export interface CategoryRequestState {
  loading: boolean;
  error: string | null;
  data: CategoryRequest[];
  total: number;
  currentPage: number;
  totalPages: number;
  fetched: boolean;
}

const initialState: CategoryRequestState = {
  loading: false,
  error: null,
  data: [],
  total: 0,
  currentPage: 1,
  totalPages: 1,
  fetched: false,
};

const categoryRequestSlice = createSlice({
  name: 'categoryRequest',
  initialState,
  reducers: {
    clearCategoryRequests: (state) => {
      state.data = [];
      state.total = 0;
      state.currentPage = 1;
      state.totalPages = 1;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCategoryRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getCategoryRequest.fulfilled,
        (state, action: PayloadAction<CategoryRequestResponse>) => {
          state.loading = false;
          state.data = action.payload.data;
          state.total = action.payload.total;
          state.currentPage = action.payload.currentPage;
          state.totalPages = action.payload.totalPages;
          state.fetched = true;
        }
      )
      .addCase(getCategoryRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
        state.fetched = true;
      });
  },
});

export const { clearCategoryRequests } = categoryRequestSlice.actions;
export default categoryRequestSlice.reducer;
