import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { deleteParentCategory } from '@/services/categoryService';
import { AxiosError } from 'axios';

interface DeleteParentCategoryState {
  isLoading: boolean;
  error: string | { message: string } | null;
  success: boolean;
  message: string | null;
}

const initialState: DeleteParentCategoryState = {
  isLoading: false,
  error: null,
  success: false,
  message: null,
};

export const deleteParentCategorySlice = createAsyncThunk(
  'parentCategory/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await deleteParentCategory(id);
      return response.message;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const parentCategoryDeleteSlice = createSlice({
  name: 'deleteParentCategory',
  initialState,
  reducers: {
    resetDeleteParentCategoryState: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteParentCategorySlice.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(deleteParentCategorySlice.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload;
      })
      .addCase(deleteParentCategorySlice.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.success = false;
      });
  },
});

export const { resetDeleteParentCategoryState } = parentCategoryDeleteSlice.actions;
export default parentCategoryDeleteSlice.reducer;
