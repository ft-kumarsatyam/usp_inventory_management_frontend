import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { CreateSubCategoryResponse, createSubCategory } from '@/services/categoryService';

interface CategoryState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  createdSubCategory: CreateSubCategoryResponse | null;
}

const initialState: CategoryState = {
  isLoading: false,
  error: null,
  success: false,
  createdSubCategory: null,
};

export const createChildCategorySlice = createAsyncThunk(
  'category/createSubCategory',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await createSubCategory(formData);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const subCategorySlice = createSlice({
  name: 'subCategory',
  initialState,
  reducers: {
    resetSubCategoryState: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.createdSubCategory = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createChildCategorySlice.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
        state.createdSubCategory = null;
      })
      .addCase(createChildCategorySlice.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.createdSubCategory = action.payload;
      })
      .addCase(createChildCategorySlice.rejected, (state, action) => {
        state.isLoading = false;
        state.success = false;
        state.error = action.payload as string;
        state.createdSubCategory = null;
      });
  },
});

export const { resetSubCategoryState } = subCategorySlice.actions;
export default subCategorySlice.reducer;
