import { fetchWarehouseStats } from '@/services/warehouseService';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';

type WarehouseStats = {
  totalWarehouses: number;
  activeWarehouses: number;
  inActiveWarehouses: number;
};
interface WarehouseStatsState {
  warehouseStats: WarehouseStats;
  loading: boolean;
  error: string | null;
  fetched: boolean;
}
const initialState: WarehouseStatsState = {
  warehouseStats: { totalWarehouses: 0, activeWarehouses: 0, inActiveWarehouses: 0 },
  loading: false,
  error: null,
  fetched: false,
};
export const getWarehouseStats = createAsyncThunk<WarehouseStats>(
  'warehouse/stats',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetchWarehouseStats();
      return {
        totalWarehouses: res.data.total,
        activeWarehouses: res.data.active,
        inActiveWarehouses: res.data.inactive,
      };
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);
const warehouseStatsSlice = createSlice({
  name: 'warehouseStats',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getWarehouseStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWarehouseStats.fulfilled, (state, action) => {
        state.loading = false;
        state.warehouseStats = action.payload;
        state.fetched = true;
      })
      .addCase(getWarehouseStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.fetched = true;
      });
  },
});
export default warehouseStatsSlice.reducer;
