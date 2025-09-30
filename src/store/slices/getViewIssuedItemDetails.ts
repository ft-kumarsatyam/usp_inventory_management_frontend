import { AxiosError } from 'axios';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchViewIssuedItemDetail,
  FetchAddedItemsResponse,
} from '@/services/inventoryManagerService';

interface AddedItemsState {
  data: FetchAddedItemsResponse | null;
  loading: boolean;
  error: string | null;
  AddedItemsStateFetched: boolean;
}

const initialState: AddedItemsState = {
  data: null,
  loading: false,
  error: null,
  AddedItemsStateFetched: false,
};

export const getViewIssueItems = createAsyncThunk<
  FetchAddedItemsResponse,
  { requestId: number; subCategoryId?: number },
  { rejectValue: string }
>('addedItems/getAddedIssueItems', async ({ requestId, subCategoryId }, { rejectWithValue }) => {
  try {
    const res = await fetchViewIssuedItemDetail(requestId, subCategoryId);
    return res;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(
      (error.response?.data as string) || error.message || 'Failed to fetch added items'
    );
  }
});

const viewIssuedItemSlice = createSlice({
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
      .addCase(getViewIssueItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getViewIssueItems.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.AddedItemsStateFetched = true;
      })
      .addCase(getViewIssueItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.AddedItemsStateFetched = true;
      });
  },
});

export const { resetAddedItems } = viewIssuedItemSlice.actions;
export default viewIssuedItemSlice.reducer;
