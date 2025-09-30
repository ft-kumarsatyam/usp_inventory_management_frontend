import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import {
  fetchCategory,
  Category as CategoryType,
  FetchCategoryParams,
  CategoryTreeResponse,
} from '@/services/categoryService';

interface CategoryState {
  category: CategoryType[];
  loading: boolean;
  error: string | null;
  fetched: boolean;
  totalPages: number;
  currentPage: number;
  totalItems: number;
}

const initialState: CategoryState = {
  category: [],
  loading: false,
  error: null,
  fetched: false,
  totalPages: 0,
  currentPage: 1,
  totalItems: 0,
};

export const getCategory = createAsyncThunk<
  CategoryTreeResponse, // ✅ updated type
  FetchCategoryParams | undefined,
  { rejectValue: string }
>('category/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const response = await fetchCategory(params);

    if (!response?.data || !Array.isArray(response.data)) {
      throw new Error('Invalid response format');
    }

    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue((error.response?.data as string) || error.message);
  }
});

const categorySlice = createSlice({
  name: 'category',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.category = action.payload.data;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
        state.totalItems = action.payload.total;
        state.fetched = true;
      })
      .addCase(getCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch categories';
        state.fetched = true;
      });
  },
});

export default categorySlice.reducer;
