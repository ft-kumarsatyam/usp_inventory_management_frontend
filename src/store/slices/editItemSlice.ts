// @/store/slices/DSO/updateItemSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { updateItemService } from '@/services/itemService';
import { AxiosError } from 'axios';

interface UpdatedItem {
  id: number;
  item_name: string;
}

interface UpdateItemState {
  loading: boolean;
  success: boolean;
  error: string | null;
  updatedItem: UpdatedItem | null;
  message: string | null;
}

const initialState: UpdateItemState = {
  loading: false,
  success: false,
  error: null,
  updatedItem: null,
  message: null,
};

// Async thunk
export const updateItem = createAsyncThunk(
  'item/update',
  async ({ id, formData }: { id: string | number; formData: FormData }, { rejectWithValue }) => {
    try {
      const response = await updateItemService(id, formData);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error.message || 'Failed to update item');
    }
  }
);

// Slice
const updateItemSlice = createSlice({
  name: 'updateItem',
  initialState,
  reducers: {
    resetUpdateItemState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.updatedItem = null;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateItem.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        state.updatedItem = null;
        state.message = null;
      })
      .addCase(updateItem.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.updatedItem = action.payload.item;
        state.message = action.payload.message;
      })
      .addCase(updateItem.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload as string;
        state.updatedItem = null;
        state.message = null;
      });
  },
});

export const { resetUpdateItemState } = updateItemSlice.actions;
export default updateItemSlice.reducer;
