import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createParentCategory, CreateParentCategoryResponse } from '@/services/categoryService';

interface CategoryState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  createdCategory: CreateParentCategoryResponse | null;
}

const initialState: CategoryState = {
  isLoading: false,
  error: null,
  success: false,
  createdCategory: null,
};

// Async thunk for creating parent category
export const createParentCategorySlice = createAsyncThunk(
  'category/createParentCategory',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await createParentCategory(formData);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

// Slice
const categorySlice = createSlice({
  name: 'category',
  initialState,
  reducers: {
    resetCategoryState: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.createdCategory = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createParentCategorySlice.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
        state.createdCategory = null;
      })
      .addCase(createParentCategorySlice.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.createdCategory = action.payload;
      })
      .addCase(createParentCategorySlice.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.success = false;
        state.createdCategory = null;
      });
  },
});

export const { resetCategoryState } = categorySlice.actions;
export default categorySlice.reducer;
