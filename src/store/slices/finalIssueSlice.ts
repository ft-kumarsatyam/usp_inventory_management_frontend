import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  finalIssueRequest,
  FinalIssuePayload,
  FinalIssueResponse,
} from '@/services/requestService';

interface FinalIssueState {
  loading: boolean;
  error: string | null;
  data: FinalIssueResponse | null;
}

const initialState: FinalIssueState = {
  loading: false,
  error: null,
  data: null,
};

export const postFinalIssue = createAsyncThunk<
  FinalIssueResponse,
  { id: number; payload: FinalIssuePayload },
  { rejectValue: string }
>('finalIssue/postFinalIssue', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const response = await finalIssueRequest(id, payload);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Something went wrong');
  }
});

const finalIssueSlice = createSlice({
  name: 'finalIssue',
  initialState,
  reducers: {
    resetFinalIssueState: (state) => {
      state.loading = false;
      state.error = null;
      state.data = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(postFinalIssue.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.data = null;
      })
      .addCase(postFinalIssue.fulfilled, (state, action: PayloadAction<FinalIssueResponse>) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(postFinalIssue.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to post final issue';
      });
  },
});

export const { resetFinalIssueState } = finalIssueSlice.actions;

export default finalIssueSlice.reducer;
