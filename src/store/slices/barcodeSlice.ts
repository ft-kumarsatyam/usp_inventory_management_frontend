// store/slices/barcodeSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getBarcode } from '@/services/barcodeService';
import { AxiosError } from 'axios';

export const fetchBarcode = createAsyncThunk(
  'barcode/fetchBarcode',
  async (
    { category_id, sub_category_id }: { category_id: number; sub_category_id: number },
    { rejectWithValue }
  ) => {
    try {
      const data = await getBarcode(category_id, sub_category_id);
      return data;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue(error?.response?.data || 'Failed to fetch barcode');
    }
  }
);

interface BarcodeState {
  barcode: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: BarcodeState = {
  barcode: null,
  loading: false,
  error: null,
};

const barcodeSlice = createSlice({
  name: 'barcode',
  initialState,
  reducers: {
    clearBarcode(state) {
      state.barcode = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBarcode.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.barcode = null;
      })
      .addCase(fetchBarcode.fulfilled, (state, action) => {
        state.loading = false;
        state.barcode = action.payload?.barcode || null;
      })
      .addCase(fetchBarcode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.barcode = null;
      });
  },
});

export const { clearBarcode } = barcodeSlice.actions;
export default barcodeSlice.reducer;
