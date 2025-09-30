import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  subCategoryStatsByIdService,
  FetchSubCategoryStatsResponse,
} from '@/services/subCategoryStatsByIdService';
import { AxiosError } from 'axios';

interface SubCategoryStatsState {
  data: FetchSubCategoryStatsResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: SubCategoryStatsState = {
  data: null,
  loading: false,
  error: null,
};

// Async thunk
export const getSubCategoryStatsSlice = createAsyncThunk<
  FetchSubCategoryStatsResponse,
  number | { subCategoryId: number; districtId?: number | null }
>('subCategoryStats/fetch', async (arg, { rejectWithValue }) => {
  try {
    let subCategoryId: number;
    let districtId: number | null | undefined = null;

    if (typeof arg === 'number') {
      subCategoryId = arg;
    } else {
      subCategoryId = arg.subCategoryId;
      districtId = arg.districtId;
    }

    const response = await subCategoryStatsByIdService(subCategoryId, districtId);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to fetch subcategory stats');
  }
});

const subCategoryStatsSlice = createSlice({
  name: 'subCategoryStats',
  initialState,
  reducers: {
    clearSubCategoryStats: (state) => {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSubCategoryStatsSlice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSubCategoryStatsSlice.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getSubCategoryStatsSlice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSubCategoryStats } = subCategoryStatsSlice.actions;

export default subCategoryStatsSlice.reducer;
