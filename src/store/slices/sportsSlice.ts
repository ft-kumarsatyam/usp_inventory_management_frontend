import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchAllSports } from '@/services/sportsService';
import { AxiosError } from 'axios';

export interface Sport {
  id: number;
  name: string;
}

interface SportsState {
  data: Sport[];
  loading: boolean;
  error: string | null;
  fetched: boolean;
}

const initialState: SportsState = {
  data: [],
  loading: false,
  error: null,
  fetched: false,
};

// Thunk to fetch sports
export const getSports = createAsyncThunk<Sport[], { name?: string } | undefined>(
  'sports/getAll',
  async (params, { rejectWithValue }) => {
    try {
      const data = await fetchAllSports(params?.name);
      return data;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const sportsSlice = createSlice({
  name: 'sports',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getSports.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSports.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.fetched = true;
      })
      .addCase(getSports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.fetched = true;
      });
  },
});

export default sportsSlice.reducer;
