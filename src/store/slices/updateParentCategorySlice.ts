import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { updateParentCategory, CreateParentCategoryResponse } from '@/services/categoryService';

interface UpdateParentCategoryState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
  updatedParentCategory: CreateParentCategoryResponse | null;
}

const initialState: UpdateParentCategoryState = {
  isLoading: false,
  error: null,
  success: false,
  updatedParentCategory: null,
};

// Async thunk for updating parent category
export const updateParentCategorySlice = createAsyncThunk(
  'category/updateParentCategory',
  async ({ id, formData }: { id: number | undefined; formData: FormData }, { rejectWithValue }) => {
    try {
      const response = await updateParentCategory(id, formData);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const parentCategoryUpdateSlice = createSlice({
  name: 'updateParentCategory',
  initialState,
  reducers: {
    resetUpdateParentCategoryState: (state) => {
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.updatedParentCategory = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateParentCategorySlice.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.success = false;
        state.updatedParentCategory = null;
      })
      .addCase(updateParentCategorySlice.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.updatedParentCategory = action.payload;
      })
      .addCase(updateParentCategorySlice.rejected, (state, action) => {
        state.isLoading = false;
        state.success = false;
        state.error = action.payload as string;
        state.updatedParentCategory = null;
      });
  },
});

export const { resetUpdateParentCategoryState } = parentCategoryUpdateSlice.actions;
export default parentCategoryUpdateSlice.reducer;
