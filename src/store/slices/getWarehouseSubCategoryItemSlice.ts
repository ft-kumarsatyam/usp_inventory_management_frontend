import {
  Category,
  WarehouseSubCategoryItemQueryParams,
  fetchWarehouseSubCategoryWithItemId,
} from '@/services/warehouseService';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

type FetchWarehouseSubCategoryPayload = {
  subCategoryId: number | string;
  warehouseId: number | string;
  params?: WarehouseSubCategoryItemQueryParams;
};

type WarehouseSubCategoryItemsState = {
  data: Category | null;
  loading: boolean;
  filters: {
    item_name: string;
    condition: string;
    is_status: string;
    page: number;
    limit: number;
  };
  error: string | null;
  categoryFetched: boolean;
};

const initialState: WarehouseSubCategoryItemsState = {
  data: null,
  filters: {
    item_name: '',
    condition: '',
    is_status: '',
    page: 1,
    limit: 10,
  },
  loading: false,
  error: null,
  categoryFetched: false,
};

export const getWarehouseSubCategoryItemIdThunk = createAsyncThunk<
  Category,
  FetchWarehouseSubCategoryPayload,
  { rejectValue: string }
>(
  'warehouseSubCategoryItem/fetch',
  async ({ warehouseId, subCategoryId, params }, { rejectWithValue }) => {
    try {
      const data = await fetchWarehouseSubCategoryWithItemId(warehouseId, subCategoryId, params);
      return data;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error.message || 'Failed to fetch subcategory of the warehouse');
    }
  }
);

const warehouseSubCategoryItemsSlice = createSlice({
  name: 'warehouseSubCategoryItems',
  initialState,
  reducers: {
    setItemName: (state, action: PayloadAction<string>) => {
      state.filters.item_name = action.payload;
      state.filters.page = 1;
    },
    setIsStatus: (state, action: PayloadAction<string>) => {
      state.filters.is_status = action.payload;
      state.filters.page = 1;
    },
    setCondition: (state, action: PayloadAction<string>) => {
      state.filters.condition = action.payload;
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
        item_name: '',
        condition: '',
        is_status: '',
        page: 1,
        limit: 10,
      };
    },
    clearFilter: (
      state,
      action: PayloadAction<keyof WarehouseSubCategoryItemsState['filters']>
    ) => {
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
      .addCase(getWarehouseSubCategoryItemIdThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWarehouseSubCategoryItemIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.categoryFetched = true;
      })
      .addCase(getWarehouseSubCategoryItemIdThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch';
        state.categoryFetched = true;
      });
  },
});

export const {
  setPage,
  setLimit,
  setIsStatus,
  setItemName,
  setCondition,
  clearAllFilters,
  clearFilter,
} = warehouseSubCategoryItemsSlice.actions;

export default warehouseSubCategoryItemsSlice.reducer;
