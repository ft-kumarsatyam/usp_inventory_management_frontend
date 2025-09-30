import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  FetchWarehouseSubCategoriesWithCountResponse,
  FetchWarehouseSubCategoriesWithCountParams,
  fetchWarehouseSubCategoriesWithItemsCount,
} from '../../services/warehouseService';
import { AxiosError } from 'axios';

type FetchWarehouseSubCategoryPayload = {
  warehouseId: number;
  params?: FetchWarehouseSubCategoriesWithCountParams;
};

type WarehouseSubCategoryState = {
  data: FetchWarehouseSubCategoriesWithCountResponse | null;
  loading: boolean;
  filters: {
    sort_order: string;
    item_label: string;
    sport_id: string;
    consumable_type: string;
    category_name: string;
    page: number;
    limit: number;
  };
  error: string | null;
  fetch: boolean;
};

const initialState: WarehouseSubCategoryState = {
  data: null,
  filters: {
    sort_order: '',
    item_label: '',
    sport_id: '',
    consumable_type: '',
    page: 1,
    limit: 10,
    category_name: '',
  },
  loading: false,
  error: null,
  fetch: false,
};

export const fetchWarehouseSubCategories = createAsyncThunk<
  FetchWarehouseSubCategoriesWithCountResponse,
  FetchWarehouseSubCategoryPayload
>(
  'warehouse/get_sub_category_with_items_count',
  async ({ warehouseId, params }, { rejectWithValue }) => {
    try {
      const response = await fetchWarehouseSubCategoriesWithItemsCount(warehouseId, params);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error.message || 'Failed to fetch sub categories');
    }
  }
);

export const warehouseSubCategorySlice = createSlice({
  name: 'warehouseSubCategory',
  initialState,
  reducers: {
    setCategoryName: (state, action: PayloadAction<string>) => {
      state.filters.category_name = action.payload;
      state.filters.page = 1;
    },
    setOrder: (state, action: PayloadAction<string>) => {
      state.filters.sort_order = action.payload;
      state.filters.page = 1;
    },
    setItemLabel: (state, action: PayloadAction<string>) => {
      state.filters.item_label = action.payload;
      state.filters.page = 1;
    },
    setSportId: (state, action: PayloadAction<string>) => {
      state.filters.sport_id = action.payload;
      state.filters.page = 1;
    },
    setConsumableType: (state, action: PayloadAction<string>) => {
      state.filters.consumable_type = action.payload;
      state.filters.page = 1;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.filters.limit = action.payload;
      state.filters.page = 1;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.filters.page = action.payload;
    },
    clearAllFilters: (state) => {
      state.filters = {
        category_name: '',
        sort_order: '',
        item_label: '',
        sport_id: '',
        consumable_type: '',
        page: 1,
        limit: 10,
      };
    },
    clearFilter: (state, action: PayloadAction<keyof WarehouseSubCategoryState['filters']>) => {
      const key = action.payload;

      if (key === 'page') {
        state.filters.page = 1;
      } else if (key === 'limit') {
        state.filters.limit = 10;
      } else {
        state.filters[key] = '';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWarehouseSubCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWarehouseSubCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.fetch = true;
      })
      .addCase(fetchWarehouseSubCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.fetch = true;
      });
  },
});
export const {
  setCategoryName,
  setOrder,
  setItemLabel,
  setSportId,
  setConsumableType,
  setLimit,
  setPage,
  clearFilter,
  clearAllFilters,
} = warehouseSubCategorySlice.actions;

export default warehouseSubCategorySlice.reducer;
