import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { updateUserRequestStatus } from '@/services/userService';

export const updateUserRequest = createAsyncThunk(
  'userRequest/updateStatus',
  async ({ id, status }: { id: number; status: 'approved' | 'rejected' }, { rejectWithValue }) => {
    try {
      const res = await updateUserRequestStatus(id, status);
      return res;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

interface UserRequestState {
  loading: boolean;
  error: string | null;
  success: boolean;
}

const initialState: UserRequestState = {
  loading: false,
  error: null,
  success: false,
};

const updateUserRequestSlice = createSlice({
  name: 'userRequest',
  initialState,
  reducers: {
    resetUserRequestState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateUserRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateUserRequest.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateUserRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = false;
      });
  },
});

export const { resetUserRequestState } = updateUserRequestSlice.actions;
export default updateUserRequestSlice.reducer;
