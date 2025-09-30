import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getQuantity, getQuantityResponse } from '@/services/endUserService';

export const fetchQuantity = createAsyncThunk<
  getQuantityResponse,
  { districtId: number | null; subCategoryId: number | null },
  { rejectValue: string }
>('quantity/fetchQuantity', async ({ districtId, subCategoryId }, { rejectWithValue }) => {
  try {
    const response = await getQuantity(districtId, subCategoryId);
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue((error.response?.data as string) || error.message);
  }
});

type QuantityState = {
  data: getQuantityResponse | null;
  loading: boolean;
  error: string | null;
};

const initialState: QuantityState = {
  data: null,
  loading: false,
  error: null,
};

const quantitySlice = createSlice({
  name: 'quantity',
  initialState,
  reducers: {
    resetQuantity: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuantity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuantity.fulfilled, (state, action: PayloadAction<getQuantityResponse>) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchQuantity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { resetQuantity } = quantitySlice.actions;
export default quantitySlice.reducer;
