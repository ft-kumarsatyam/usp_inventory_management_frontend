import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosError } from 'axios';
import { deleteUser as deleteUserService } from '@/services/userService';

interface DeleteUserState {
  loading: boolean;
  error: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  deletedIds: number[];
}

const initialState: DeleteUserState = {
  loading: false,
  error: null,
  status: 'idle',
  deletedIds: [],
};

// Async thunk to delete one or more users
export const deleteUsers = createAsyncThunk<number[], number[], { rejectValue: string }>(
  'user/deleteUsers',
  async (ids, { rejectWithValue }) => {
    try {
      await deleteUserService(ids); // call service with an array
      return ids;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error.message || 'Failed to delete users');
    }
  }
);

const deleteUsersSlice = createSlice({
  name: 'deleteUsers',
  initialState,
  reducers: {
    resetDeleteUsersState: (state) => {
      state.loading = false;
      state.error = null;
      state.status = 'idle';
      state.deletedIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'loading';
        state.deletedIds = [];
      })
      .addCase(deleteUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.status = 'succeeded';
        state.deletedIds = action.payload;
      })
      .addCase(deleteUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to delete users';
        state.status = 'failed';
      });
  },
});

export const { resetDeleteUsersState } = deleteUsersSlice.actions;
export default deleteUsersSlice.reducer;
