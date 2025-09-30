import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchUsers } from '@/services/userService';
import { FetchUsersParams, FetchUsersResponse } from '@/types/user';
import type { AxiosError } from 'axios';

interface FilterState {
  searchQuery: string;
  selectRole: string;
  selectDistrict: string;
  page: number;
  limit: number;
}
interface UsersState {
  users: FetchUsersResponse;
  loading: boolean;
  error: string | null;
  filters: FilterState;
  userFetched: boolean;
  limit: number;
}

const initialState: UsersState = {
  users: {
    data: [],
    total: 0,
    total_pages: 0,
    current_page: 1,
  },
  loading: false,
  error: null,
  filters: {
    searchQuery: '',
    selectRole: '',
    selectDistrict: '',
    page: 1,
    limit: 10,
  },
  userFetched: false,
  limit: 0,
};

export const getUsers = createAsyncThunk<
  FetchUsersResponse,
  FetchUsersParams,
  { rejectValue: string }
>('users/getUsers', async (params, { rejectWithValue }) => {
  try {
    const response = await fetchUsers(params);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch users');
  }
});

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.filters.searchQuery = action.payload;
      state.filters.page = 1;
    },
    setSelectRole: (state, action: PayloadAction<string>) => {
      state.filters.selectRole = action.payload;
      state.filters.page = 1;
    },
    setSelectDistrict: (state, action: PayloadAction<string>) => {
      state.filters.selectDistrict = action.payload;
      state.filters.page = 1;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.filters.page = action.payload;
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.filters.limit = action.payload;
      state.filters.page = 1;
    },
    resetFilters: (state) => {
      const currentLimit = state.filters.limit;
      state.filters = {
        ...initialState.filters,
        limit: currentLimit,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUsers.fulfilled, (state, action: PayloadAction<FetchUsersResponse>) => {
        state.loading = false;
        state.users = action.payload;
        state.userFetched = true;
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unknown error occurred';
        state.userFetched = true;
      });
  },
});

export const { setSearchQuery, setSelectDistrict, setSelectRole, setPage, setLimit, resetFilters } =
  userSlice.actions;
export default userSlice.reducer;
