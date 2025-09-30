import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createUser as createUserService } from '@/services/userService';
import type { AxiosError } from 'axios';
import { UserInput } from '@/types/user';

interface UserState {
  user: UserInput | null;
  loading: boolean;
  error: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: UserState = {
  user: null,
  loading: false,
  error: null,
  status: 'idle',
};

// Async thunk
export const createUser = createAsyncThunk<UserInput, UserInput, { rejectValue: string }>(
  'users/createUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await createUserService(userData);
      return response;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const createUserSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    resetUserState: (state) => {
      state.user = null;
      state.loading = false;
      state.error = null;
      state.status = 'idle';
    },
    resetStatus: (state) => {
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'loading';
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.status = 'succeeded';
      })
      .addCase(createUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to create user';
        state.status = 'failed';
      });
  },
});

export const { resetUserState, resetStatus } = createUserSlice.actions;
export default createUserSlice.reducer;
