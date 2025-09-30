import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { updateSubCategory } from '@/services/categoryService';
import { CreateSubCategoryResponse } from '@/services/categoryService';

interface UpdateCategoryState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  updatedSubCategory: CreateSubCategoryResponse | null;
}

const initialState: UpdateCategoryState = {
  isLoading: false,
  error: null,
  success: false,
  updatedSubCategory: null,
};

//  Async thunk for updating a subcategory
export const updateChildCategorySlice = createAsyncThunk(
  'category/updateSubCategory',
  async ({ id, formData }: { id: number; formData: FormData }, { rejectWithValue }) => {
    try {
      const response = await updateSubCategory(id, formData);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const updateSubCategorySlice = createSlice({
  name: 'updateSubCategory',
  initialState,
  reducers: {
    resetUpdateSubCategoryState: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.updatedSubCategory = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateChildCategorySlice.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
        state.updatedSubCategory = null;
      })
      .addCase(updateChildCategorySlice.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.updatedSubCategory = action.payload;
      })
      .addCase(updateChildCategorySlice.rejected, (state, action) => {
        state.isLoading = false;
        state.success = false;
        state.error = action.payload as string;
        state.updatedSubCategory = null;
      });
  },
});

export const { resetUpdateSubCategoryState } = updateSubCategorySlice.actions;
export default updateSubCategorySlice.reducer;
