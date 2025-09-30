// store/slices/addItemSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { addItemService, InventoryItem } from '@/services/itemService';
import { AxiosError } from 'axios';

type APIErrorResponse = {
  message?: string;
};
interface InventoryState {
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  items: InventoryItem[];
  stats: InventoryStats;
  loading: boolean;
  statsLoading: boolean;
  exportLoading: boolean;
  error: string | null;
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    perPage: number;
  };
  filters: {
    search: string;
    condition: string;
    status: string;
  };
}

interface InventoryStats {
  totalItems: number;
  newItems: number;
  inUseItems: number;
  damagedItems: number;
}

const initialState: InventoryState = {
  status: 'idle',
  items: [],
  stats: {
    totalItems: 0,
    newItems: 0,
    inUseItems: 0,
    damagedItems: 0,
  },
  loading: false,
  statsLoading: false,
  exportLoading: false,
  error: null,
  pagination: {
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    perPage: 10,
  },
  filters: {
    search: '',
    condition: '',
    status: '',
  },
};

// Async thunks
export const addItemSlice = createAsyncThunk(
  'inventory/addItem',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await addItemService(formData);
      return response;
    } catch (err) {
      const error = err as AxiosError<APIErrorResponse>;

      const message =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Something went wrong';

      return rejectWithValue(message);
    }
  }
);

// Slice
const addInventory = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        search: '',
        condition: '',
        status: '',
      };
    },
    setCurrentPage: (state, action) => {
      state.pagination.currentPage = action.payload;
    },
    resetInventoryState: (state) => {
      state.items = [];
      state.loading = false;
      state.error = null;
      state.pagination = {
        totalItems: 0,
        totalPages: 0,
        currentPage: 1,
        perPage: 10,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Add inventory item
      .addCase(addItemSlice.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.status = 'loading';
      })
      .addCase(addItemSlice.fulfilled, (state) => {
        state.loading = false;
        state.status = 'succeeded';
      })
      .addCase(addItemSlice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.status = 'failed';
      });
  },
});

export default addInventory.reducer;
