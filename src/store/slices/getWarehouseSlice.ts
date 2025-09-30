import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import { fetchWarehouse, FetchAssignedWarehouseResponse } from '@/services/warehouseService';

type Warehouse = FetchAssignedWarehouseResponse;

interface WarehouseState {
  warehouses: Warehouse[];
  loading: boolean;
  error: string | null;
  fetched: boolean;
}

const initialState: WarehouseState = {
  warehouses: [],
  loading: false,
  error: null,
  fetched: false,
};

export interface GetWarehouseParams {
  district_id?: number;
  search?: string;
}

export const getWarehouse = createAsyncThunk<
  Warehouse[],
  GetWarehouseParams | undefined,
  { rejectValue: string }
>('warehouse/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const data = await fetchWarehouse(params);
    return data;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue((error.response?.data as string) || error.message);
  }
});

const warehouseSlice = createSlice({
  name: 'warehouses',
  initialState,
  reducers: {
    resetWarehouses: (state) => {
      state.warehouses = [];
      state.loading = false;
      state.error = null;
      state.fetched = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getWarehouse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWarehouse.fulfilled, (state, action) => {
        state.loading = false;
        state.warehouses = action.payload;
        state.fetched = true;
      })
      .addCase(getWarehouse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch warehouses';
        state.fetched = true;
      });
  },
});

export const { resetWarehouses } = warehouseSlice.actions;
export default warehouseSlice.reducer;
