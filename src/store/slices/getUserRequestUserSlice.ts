import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchRequestUsers } from '@/services/userService';
import { FetchUsersParams, FetchUsersResponse } from '@/types/user';
import type { AxiosError } from 'axios';

interface RequestUsersState {
  requestUsers: FetchUsersResponse;
  loading: boolean;
  error: string | null;
  userRequestFetched: boolean;
  requestUserlimit: number;
  requestUserpage: number;
}

const initialState: RequestUsersState = {
  requestUsers: {
    data: [],
    total: 0,
    total_pages: 0,
    current_page: 1,
  },
  loading: false,
  error: null,
  userRequestFetched: false,
  requestUserpage: 1,
  requestUserlimit: 10,
};

export const getRequestUsers = createAsyncThunk<
  FetchUsersResponse,
  FetchUsersParams,
  { rejectValue: string }
>('requestUsers/getRequestUsers', async (params, { rejectWithValue }) => {
  try {
    const response = await fetchRequestUsers(params);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch request users');
  }
});

const requestUsersSlice = createSlice({
  name: 'requestUsers',
  initialState,
  reducers: {
    setUserRequestPage: (state, action: PayloadAction<number>) => {
      state.requestUserpage = action.payload;
    },
    setUserRequestLimit: (state, action: PayloadAction<number>) => {
      state.requestUserlimit = action.payload;
      state.requestUserpage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getRequestUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRequestUsers.fulfilled, (state, action: PayloadAction<FetchUsersResponse>) => {
        state.loading = false;
        state.requestUsers = action.payload;
        state.userRequestFetched = true;
      })
      .addCase(getRequestUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Something went wrong!';
        state.userRequestFetched = true;
      });
  },
});

export const { setUserRequestPage, setUserRequestLimit } = requestUsersSlice.actions;
export default requestUsersSlice.reducer;
