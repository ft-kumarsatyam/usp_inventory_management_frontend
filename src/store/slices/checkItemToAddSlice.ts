import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { checkItemToAdd, CheckItemToAddResponse } from '@/services/inventoryManagerService';

interface CheckItemToAddState {
  data: CheckItemToAddResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: CheckItemToAddState = {
  data: null,
  loading: false,
  error: null,
};

export const getCheckItemToAdd = createAsyncThunk<
  CheckItemToAddResponse,
  string,
  { rejectValue: string }
>('checkItemToAdd/fetch', async (productId, { rejectWithValue }) => {
  try {
    const res = await checkItemToAdd(productId);
    return res;
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    return rejectWithValue(error.response?.data?.message || 'Item not found');
  }
});

const checkItemToAddSlice = createSlice({
  name: 'checkItemToAdd',
  initialState,
  reducers: {
    resetCheckItemToAdd: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCheckItemToAdd.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCheckItemToAdd.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getCheckItemToAdd.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { resetCheckItemToAdd } = checkItemToAddSlice.actions;
export default checkItemToAddSlice.reducer;
