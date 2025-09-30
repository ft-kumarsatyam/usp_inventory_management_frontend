import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosError } from 'axios';
import { updateUser as updateUserService } from '@/services/userService';
import { UserInput } from '@/types/user';

interface UpdateUserState {
  loading: boolean;
  error: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: UpdateUserState = {
  loading: false,
  error: null,
  status: 'idle',
};

// Async thunk for partial update
export const updateUser = createAsyncThunk<
  void,
  { userId: number; data: Partial<UserInput> },
  { rejectValue: string }
>('user/updateUser', async ({ userId, data }, { rejectWithValue }) => {
  try {
    await updateUserService(userId, data);
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue((error.response?.data as string) || error.message);
  }
});

const updateUserSlice = createSlice({
  name: 'updateUser',
  initialState,
  reducers: {
    resetUpdateUserState: (state) => {
      state.loading = false;
      state.error = null;
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'loading';
      })
      .addCase(updateUser.fulfilled, (state) => {
        state.loading = false;
        state.status = 'succeeded';
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;
        state.status = 'failed';
        state.error = action.payload || 'Failed to update user';
      });
  },
});

export const { resetUpdateUserState } = updateUserSlice.actions;
export default updateUserSlice.reducer;
