import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  fetchProducts,
  productResponse,
  SubCategory,
  FetchProductsParams,
} from '@/services/endUserService';

interface FilterState {
  searchQuery: string;
  selectDistrict: string;
  itemLabel: string;
  consumableType?: string;
  sportId?: number | string;
  categoryId?: number | string;
}

interface ProductState {
  products: SubCategory[];
  pagination: productResponse['pagination'] | null;
  loading: boolean;
  productFetched: boolean;
  error: string | null;
  filters: FilterState;
  currentPage: number;
  limit: number;
}

const initialState: ProductState = {
  products: [],
  pagination: null,
  loading: false,
  productFetched: false,
  error: null,
  filters: {
    selectDistrict: '',
    searchQuery: '',
    itemLabel: '',
    consumableType: '',
    sportId: '',
    categoryId: '',
  },
  currentPage: 1,
  limit: 10,
};

export const getProducts = createAsyncThunk<
  productResponse,
  { districtId: number; params?: FetchProductsParams },
  { rejectValue: string }
>('products/fetch', async ({ districtId, params }, { rejectWithValue }) => {
  try {
    const data = await fetchProducts(districtId, params);
    return data;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch products');
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    resetFilters: (state) => {
      state.filters = {
        ...state.filters,
        searchQuery: '',
        itemLabel: '',
        consumableType: '',
        sportId: '',
        categoryId: '',
      };
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.filters.searchQuery = action.payload;
    },
    setSelectDistrict: (state, action: PayloadAction<string>) => {
      state.filters.selectDistrict = action.payload;
    },
    setSelectItemLabel: (state, action: PayloadAction<string>) => {
      state.filters.itemLabel = action.payload;
    },
    setSelectConsumableType: (state, action: PayloadAction<string>) => {
      state.filters.consumableType = action.payload;
    },
    setSelectSportId: (state, action: PayloadAction<number | string>) => {
      state.filters.sportId = action.payload;
    },
    setSelectCategory: (state, action: PayloadAction<number | string>) => {
      state.filters.categoryId = action.payload;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.limit = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProducts.fulfilled, (state, action: PayloadAction<productResponse>) => {
        state.loading = false;
        state.products = action.payload.data;
        state.pagination = action.payload.pagination;
        state.productFetched = true;
      })
      .addCase(getProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
        state.productFetched = true;
      });
  },
});

export const {
  resetFilters,
  setSearchQuery,
  setSelectDistrict,
  setSelectItemLabel,
  setSelectConsumableType,
  setSelectSportId,
  setSelectCategory,
  setPage,
  setLimit,
} = productSlice.actions;
export default productSlice.reducer;
