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

export const getSubCategoriesWithCount = createAsyncThunk<
  FetchSubCategoriesWithCountResponse,
  FetchSubCategoriesWithCountParams
>('subCategoriesInventory/getWithCount', async (params, { rejectWithValue }) => {
  try {
    const response = await fetchSubCategoriesWithItemsCount(params);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch users');
  }
});

const getSubCategorySlice = createSlice({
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
      .addCase(getSubCategoriesWithCount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSubCategoriesWithCount.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.inventoryFetched = true;
      })
      .addCase(getSubCategoriesWithCount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.inventoryFetched = true;
      });
  },
});

export const { clearSubCategoryState } = getSubCategorySlice.actions;

export default getSubCategorySlice.reducer;
