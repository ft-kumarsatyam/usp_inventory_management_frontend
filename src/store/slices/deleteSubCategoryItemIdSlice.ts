import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosError } from 'axios';
import { deleteSubCategoryWithItemId } from '@/services/inventory';

interface DeleteSubCategoryItemState {
  loading: boolean;
  error: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  deletedId: number | null;
}

const initialState: DeleteSubCategoryItemState = {
  loading: false,
  error: null,
  status: 'idle',
  deletedId: null,
};

export const deleteSubCategoryItemSlice = createAsyncThunk<
  { id: number; message: string },
  number,
  { rejectValue: string }
>('subCategory/deleteItem', async (id, { rejectWithValue }) => {
  try {
    const data = await deleteSubCategoryWithItemId(id);
    return { id, message: data.message };
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to delete subcategory item');
  }
});

const deleteSubCategoryItem = createSlice({
  name: 'deleteSubCategoryItem',
  initialState,
  reducers: {
    resetDeleteSubCategoryItemState: (state) => {
      state.loading = false;
      state.error = null;
      state.status = 'idle';
      state.deletedId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteSubCategoryItemSlice.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'loading';
        state.deletedId = null;
      })
      .addCase(deleteSubCategoryItemSlice.fulfilled, (state, action) => {
        state.loading = false;
        state.status = 'succeeded';
        state.deletedId = action.payload.id;
      })
      .addCase(deleteSubCategoryItemSlice.rejected, (state, action) => {
        state.loading = false;
        state.status = 'failed';
        state.error = action.payload || 'Failed to delete subcategory item';
      });
  },
});

export const { resetDeleteSubCategoryItemState } = deleteSubCategoryItem.actions;
export default deleteSubCategoryItem.reducer;
