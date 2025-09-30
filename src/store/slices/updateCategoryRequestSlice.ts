import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { updateCategoryRequestStatus } from '@/services/categoryRequestService';
interface ApiErrorResponse {
  success?: boolean;
  message?: string;
}

export const updateCategoryRequest = createAsyncThunk(
  'categoryRequest/updateStatus',
  async ({ id, status }: { id: number; status: 'approved' | 'rejected' }, { rejectWithValue }) => {
    try {
      const res = await updateCategoryRequestStatus(id, status);
      if (!res || res.success === false) {
        return rejectWithValue(res?.message || 'This Category already exists');
      }
      return res;
    } catch (err) {
      const error = err as AxiosError<ApiErrorResponse>;
      const backendMessage =
        error.response?.data?.message || error.message || 'Something went wrong';

      return rejectWithValue(backendMessage);
    }
  }
);

interface CategoryRequestState {
  loading: boolean;
  error: string | null;
  success: boolean;
}

const initialState: CategoryRequestState = {
  loading: false,
  error: null,
  success: false,
};

const updateCategoryRequestSlice = createSlice({
  name: 'categoryRequest',
  initialState,
  reducers: {
    resetCategoryRequestState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateCategoryRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateCategoryRequest.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateCategoryRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = false;
      });
  },
});

export const { resetCategoryRequestState } = updateCategoryRequestSlice.actions;
export default updateCategoryRequestSlice.reducer;
