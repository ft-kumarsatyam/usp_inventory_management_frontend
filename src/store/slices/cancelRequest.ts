import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { cancelRequest, removeItemCartResponse } from '@/services/endUserService';
import { AxiosError } from 'axios';

export const cancelRequestThunk = createAsyncThunk<
  removeItemCartResponse,
  number,
  { rejectValue: string }
>('itemRequest/cancelRequest', async (id, { rejectWithValue }) => {
  try {
    const response = await cancelRequest(id);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to add items to cart');
  }
});

interface CancelRequestState {
  loading: boolean;
  data: removeItemCartResponse | null;
  error: string | null;
}

const initialState: CancelRequestState = {
  loading: false,
  data: null,
  error: null,
};

// Slice
const cancelRequestSlice = createSlice({
  name: 'cancelRequest',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cancelRequestThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelRequestThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(cancelRequestThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to cancel request';
      });
  },
});

export default cancelRequestSlice.reducer;
