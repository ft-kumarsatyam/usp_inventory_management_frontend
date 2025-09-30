import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { deleteSubCategory } from '@/services/categoryService';
import { AxiosError } from 'axios';

interface DeleteSubCategoryState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
}

const initialState: DeleteSubCategoryState = {
  isLoading: false,
  error: null,
  success: false,
  message: null,
};

export const deleteSubCategorySlice = createAsyncThunk(
  'subCategory/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await deleteSubCategory(id);
      return response.message;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const subCategoryDeleteSlice = createSlice({
  name: 'deleteSubCategory',
  initialState,
  reducers: {
    resetDeleteSubCategoryState: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteSubCategorySlice.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(deleteSubCategorySlice.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.message = action.payload;
      })
      .addCase(deleteSubCategorySlice.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.success = false;
      });
  },
});

export const { resetDeleteSubCategoryState } = subCategoryDeleteSlice.actions;
export default subCategoryDeleteSlice.reducer;
