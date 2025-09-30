// slices/verifyCollectItemSlice.ts
import {
  VerfiyCollectResponse,
  verifyCollection,
  VerifyCollectPayload,
} from '@/services/inventoryManagerService';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

interface VerifyCollectItemsState {
  verifyCollectItem: VerfiyCollectResponse | null;
  loading: boolean;
  error: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: VerifyCollectItemsState = {
  verifyCollectItem: null,
  loading: false,
  error: null,
  status: 'idle',
};

export const verifyCollectItemThunk = createAsyncThunk(
  'inventory/verifyCollectItem',
  async (formData: VerifyCollectPayload, { rejectWithValue }) => {
    try {
      const response = await verifyCollection(formData);
      return response;
    } catch (err) {
      const error = err as AxiosError<VerfiyCollectResponse>;
      const message =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Something went wrong';
      return rejectWithValue(message);
    }
  }
);

const verifyCollectItemSlice = createSlice({
  name: 'verifyCollectItem',
  initialState,
  reducers: {
    resetVerifyCollectItemState: (state) => {
      state.verifyCollectItem = null;
      state.loading = false;
      state.error = null;
      state.status = 'idle';
    },
    resetVerifyCollectItemStatus: (state) => {
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifyCollectItemThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'loading';
      })
      .addCase(verifyCollectItemThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.verifyCollectItem = action.payload;
        state.status = 'succeeded';
      })
      .addCase(verifyCollectItemThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Failed to verify collection';
        state.status = 'failed';
      });
  },
});

export const { resetVerifyCollectItemState, resetVerifyCollectItemStatus } =
  verifyCollectItemSlice.actions;

export default verifyCollectItemSlice.reducer;
