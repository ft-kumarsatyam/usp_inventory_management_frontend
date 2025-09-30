import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { requestCartItems, RequestCartItemsPayload } from '@/services/endUserService';

interface CartRequestState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

const initialState: CartRequestState = {
  loading: false,
  success: false,
  error: null,
};

export const cartItemsRequest = createAsyncThunk<
  void,
  RequestCartItemsPayload,
  { rejectValue: string }
>('cart/requestCartItems', async (payload, { rejectWithValue }) => {
  try {
    await requestCartItems(payload);
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to add items to cart');
  }
});

const cartRequestSlice = createSlice({
  name: 'cartRequest',
  initialState,
  reducers: {
    resetCartRequestState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(cartItemsRequest.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(cartItemsRequest.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(cartItemsRequest.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { resetCartRequestState } = cartRequestSlice.actions;
export default cartRequestSlice.reducer;
