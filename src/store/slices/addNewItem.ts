import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  AddItemPayload,
  AddItemResponse,
  addItemToRequest,
} from '@/services/inventoryManagerService';
import { AxiosError } from 'axios';

interface AddItemState {
  loading: boolean;
  success: boolean;
  error: string | null;
  data: AddItemResponse['data'] | null;
}

const initialState: AddItemState = {
  loading: false,
  success: false,
  error: null,
  data: null,
};

export const addItemThunk = createAsyncThunk<
  AddItemResponse,
  AddItemPayload,
  { rejectValue: string }
>('addItem/addItemThunk', async (payload, { rejectWithValue }) => {
  try {
    const response = await addItemToRequest(payload);
    return response;
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(error.response?.data?.message || 'Failed to add item to request');
  }
});

const addItemSlice = createSlice({
  name: 'addItem',
  initialState,
  reducers: {
    resetAddItemState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(addItemThunk.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(addItemThunk.fulfilled, (state, action: PayloadAction<AddItemResponse>) => {
        state.loading = false;
        state.success = action.payload.success;
        state.data = action.payload.data;
      })
      .addCase(addItemThunk.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { resetAddItemState } = addItemSlice.actions;
export default addItemSlice.reducer;
