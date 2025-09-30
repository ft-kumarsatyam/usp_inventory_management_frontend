import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  FetchSubCategoriesWithCountParams,
  FetchSubCategoriesWithCountResponse,
} from '@/types/DSO/inventory';
import { fetchSubCategoriesWithItemsCount } from '@/services/inventory';
import { AxiosError } from 'axios';

interface SubCategoryState {
  data: FetchSubCategoriesWithCountResponse | null;
  loading: boolean;
  error: string | null;
  inventoryFetched: boolean;
}

const initialState: SubCategoryState = {
  data: null,
  loading: false,
  error: null,
  inventoryFetched: false,
};

export const fetchSubCategoriesWithCount = createAsyncThunk<
  FetchSubCategoriesWithCountResponse,
  FetchSubCategoriesWithCountParams
>('subCategories/fetchWithCount', async (params, { rejectWithValue }) => {
  try {
    const response = await fetchSubCategoriesWithItemsCount(params);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch users');
  }
});

const subCategorySlice = createSlice({
  name: 'subCategories',
  initialState,
  reducers: {
    clearSubCategoryState: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubCategoriesWithCount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubCategoriesWithCount.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.inventoryFetched = true;
      })
      .addCase(fetchSubCategoriesWithCount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.inventoryFetched = true;
      });
  },
});

export const { clearSubCategoryState } = subCategorySlice.actions;

export default subCategorySlice.reducer;
