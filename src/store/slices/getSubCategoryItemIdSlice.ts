// store/slices/subCategoryItemsSlice.ts

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchSubCategoryWithItemId,
  SubCategoryItemQueryParams,
  SubCategoryWithItems,
} from '@/services/inventory';
import { AxiosError } from 'axios';

type FetchSubCategoryPayload = {
  subCategoryId: number | string;
  params?: SubCategoryItemQueryParams;
};

type SubCategoryItemsState = {
  data: SubCategoryWithItems | null;
  loading: boolean;
  error: string | null;
  categoryFetched: boolean;
};

const initialState: SubCategoryItemsState = {
  data: null,
  loading: false,
  error: null,
  categoryFetched: false,
};

export const getSubCategoryItemIdSlice = createAsyncThunk<
  SubCategoryWithItems,
  FetchSubCategoryPayload,
  { rejectValue: string }
>('subCategoryItems/fetch', async ({ subCategoryId, params }, { rejectWithValue }) => {
  try {
    const response = await fetchSubCategoryWithItemId(subCategoryId, params);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch subcategory items');
  }
});

const subCategoryItemsSlice = createSlice({
  name: 'subCategoryItems',
  initialState,
  reducers: {
    clearSubCategoryItems(state) {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSubCategoryItemIdSlice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSubCategoryItemIdSlice.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.categoryFetched = true;
      })
      .addCase(getSubCategoryItemIdSlice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unknown error';
        state.categoryFetched = true;
      });
  },
});

export const { clearSubCategoryItems } = subCategoryItemsSlice.actions;
export default subCategoryItemsSlice.reducer;
