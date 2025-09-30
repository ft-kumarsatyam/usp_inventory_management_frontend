import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchCatgeoryTree } from '@/services/endUserService';
import { CategoryTreeResponse } from '@/services/categoryService';

export const fetchCategoryTree = createAsyncThunk<
  CategoryTreeResponse,
  number,
  { rejectValue: string }
>('categoryTree/fetchCategoryTree', async (districtId, { rejectWithValue }) => {
  try {
    const response = await fetchCatgeoryTree(districtId);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue((error.response?.data as string) || error.message);
  }
});

type CategoryTreeState = {
  data: CategoryTreeResponse | null;
  loading: boolean;
  error: string | null;
  categoryFetched: boolean;
};

const initialState: CategoryTreeState = {
  data: null,
  loading: false,
  error: null,
  categoryFetched: false,
};

const categoryTreeSlice = createSlice({
  name: 'categoryTree',
  initialState,
  reducers: {
    resetCategoryTree: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategoryTree.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchCategoryTree.fulfilled,
        (state, action: PayloadAction<CategoryTreeResponse>) => {
          state.loading = false;
          state.data = action.payload;
          state.categoryFetched = true;
        }
      )
      .addCase(fetchCategoryTree.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
        state.categoryFetched = true;
      });
  },
});

export const { resetCategoryTree } = categoryTreeSlice.actions;
export default categoryTreeSlice.reducer;
