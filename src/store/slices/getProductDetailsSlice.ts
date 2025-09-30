// @/store/slices/DSO/productDetailsSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchProductDetailsById, ProductDetails } from '@/services/productDetailsService';
import { AxiosError } from 'axios';

interface ProductDetailsState {
  data: ProductDetails | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProductDetailsState = {
  data: null,
  loading: false,
  error: null,
};

export const getProductDetailsSlice = createAsyncThunk(
  'productDetails/fetchById',
  async (id: number | string, { rejectWithValue }) => {
    try {
      const response = await fetchProductDetailsById(id);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error.message || 'Failed to fetch product details');
    }
  }
);

const productDetailsSlice = createSlice({
  name: 'productDetails',
  initialState,
  reducers: {
    clearProductDetails: (state) => {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProductDetailsSlice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProductDetailsSlice.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getProductDetailsSlice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearProductDetails } = productDetailsSlice.actions;
export default productDetailsSlice.reducer;
