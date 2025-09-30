import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchAddedItems, FetchAddedItemsResponse } from '@/services/inventoryManagerService';

interface AddedItemsState {
  data: FetchAddedItemsResponse | null;
  loading: boolean;
  error: string | null;
  addedItemFetched: boolean;
}

const initialState: AddedItemsState = {
  data: null,
  loading: false,
  error: null,
  addedItemFetched: false,
};

export const getAddedIssueItems = createAsyncThunk<
  FetchAddedItemsResponse,
  { requestId: number; subCategoryId?: number },
  { rejectValue: string }
>('addedItems/getAddedIssueItems', async ({ requestId, subCategoryId }, { rejectWithValue }) => {
  try {
    const res = await fetchAddedItems(requestId, subCategoryId);
    return res;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(
      (error.response?.data as string) || error.message || 'Failed to fetch added items'
    );
  }
});

const addedItemsSlice = createSlice({
  name: 'addedItems',
  initialState,
  reducers: {
    resetAddedItems: (state) => {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAddedIssueItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAddedIssueItems.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.addedItemFetched = true;
      })
      .addCase(getAddedIssueItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.addedItemFetched = true;
      });
  },
});

export const { resetAddedItems } = addedItemsSlice.actions;
export default addedItemsSlice.reducer;
