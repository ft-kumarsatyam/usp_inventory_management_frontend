// store/cartSlice.ts
import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { addItemsToCart, AddToCartPayload, AddToCartResponse } from '@/services/endUserService';

interface CartState {
  loading: boolean;
  error: string | null;
  success: boolean;
  lastResponse: AddToCartResponse | null;
}

const initialState: CartState = {
  loading: false,
  error: null,
  success: false,
  lastResponse: null,
};

export const addToCart = createAsyncThunk<
  AddToCartResponse,
  AddToCartPayload,
  { rejectValue: string }
>('cart/addToCart', async (payload, { rejectWithValue }) => {
  try {
    const data = await addItemsToCart(payload);
    return data;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to add items to cart');
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCartState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.lastResponse = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(addToCart.fulfilled, (state, action: PayloadAction<AddToCartResponse>) => {
        state.loading = false;
        state.success = action.payload.success;
        state.lastResponse = action.payload;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
        state.success = false;
      });
  },
});

export const { resetCartState } = cartSlice.actions;
export default cartSlice.reducer;
