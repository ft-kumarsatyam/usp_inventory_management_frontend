import { AxiosError } from 'axios';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { removeAddedItem, RemoveItemResponse } from '@/services/inventoryManagerService';

interface RemoveItemState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

const initialState: RemoveItemState = {
  loading: false,
  success: false,
  error: null,
};

export const deleteAddedItem = createAsyncThunk<
  RemoveItemResponse,
  { requestId: number; subCategoryId: number },
  { rejectValue: string }
>('issuedItems/deleteAddedItem', async ({ requestId }, { rejectWithValue }) => {
  try {
    const response = await removeAddedItem(requestId);
    return response;
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(error.response?.data?.message || 'Failed to delete item');
  }
});

const removeAddedItemSlice = createSlice({
  name: 'removeAddedItem',
  initialState,
  reducers: {
    resetRemoveItemState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteAddedItem.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(deleteAddedItem.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(deleteAddedItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { resetRemoveItemState } = removeAddedItemSlice.actions;
export default removeAddedItemSlice.reducer;
