// store/slices/cartSlice.ts

import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getAddedItemsToCart, Cart } from '@/services/endUserService';

// State type
interface CartState {
  carts: Cart[];
  loading: boolean;
  error: string | null;
  cartFetched: boolean;
}

const initialState: CartState = {
  carts: [],
  loading: false,
  error: null,
  cartFetched: false,
};

// Async thunk
export const getCartItem = createAsyncThunk<Cart[], void, { rejectValue: string }>(
  'cart/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getAddedItemsToCart();
      return data;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error.message || 'Failed to fetch cart items');
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCart: (state) => {
      state.carts = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCartItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCartItem.fulfilled, (state, action: PayloadAction<Cart[]>) => {
        state.loading = false;
        state.carts = action.payload;
        state.cartFetched = true;
      })
      .addCase(getCartItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
        state.cartFetched = true;
      });
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
