import { AxiosError } from 'axios';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getUpcomingReturnDetails, UpcomingReturnData } from '@/services/endUserService';

interface UpcomingReturnState {
  data: UpcomingReturnData | null;
  loading: boolean;
  error: string | null;
}

const initialState: UpcomingReturnState = {
  data: null,
  loading: false,
  error: null,
};

export const getUpcomingReturnDetailsThunk = createAsyncThunk(
  'upcomingReturn/getDetails',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getUpcomingReturnDetails();
      return response.data.data;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(
        (error.response?.data as string) ||
          error.message ||
          'Failed to fetch upcoming return details'
      );
    }
  }
);

const upcomingReturnSlice = createSlice({
  name: 'upcomingReturn',
  initialState,
  reducers: {
    resetUpcomingReturn: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUpcomingReturnDetailsThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUpcomingReturnDetailsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getUpcomingReturnDetailsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetUpcomingReturn } = upcomingReturnSlice.actions;
export default upcomingReturnSlice.reducer;
