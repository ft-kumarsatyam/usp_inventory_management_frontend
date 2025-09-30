import { requestDetailsById } from '@/services/requestService';
import { RequestData } from '@/types/request';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

type RequestByIdState = {
  data: RequestData | null;
  loading: boolean;
  error: string | null;
  requestFetched: boolean;
};

const initialState: RequestByIdState = {
  data: null,
  loading: false,
  error: null,
  requestFetched: false,
};

export const getRequestById = createAsyncThunk<
  RequestData,
  { requestId: number },
  { rejectValue: string }
>('item-request/requests', async ({ requestId }, { rejectWithValue }) => {
  try {
    const response = await requestDetailsById(requestId);
    return response.data;
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(error.message || 'Failed to fetch request');
  }
});

export const requestIdSlice = createSlice({
  name: 'requestId',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getRequestById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.requestFetched = false;
      })
      .addCase(getRequestById.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.error = null;
        state.requestFetched = true;
      })
      .addCase(getRequestById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unknown error';
        state.requestFetched = false;
      });
  },
});

export default requestIdSlice.reducer;
