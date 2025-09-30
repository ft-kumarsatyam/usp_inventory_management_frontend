import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchDistrict } from '@/services/districtService';
import { AxiosError } from 'axios';

export interface District {
  id: number;
  name: string;
  state_id: number;
  state_code: string;
}

interface DistrictState {
  districts: District[];
  loading: boolean;
  error: string | null;
  fetched: boolean;
}

const initialState: DistrictState = {
  districts: [],
  loading: false,
  error: null,
  fetched: false,
};

// Thunk to fetch districts
export const getDistricts = createAsyncThunk<District[], string | undefined>(
  'districts/fetchAll',
  async (search, { rejectWithValue }) => {
    try {
      const data = await fetchDistrict(search);
      return data;
    } catch (err) {
      const error = err as AxiosError;
      return rejectWithValue((error.response?.data as string) || error.message);
    }
  }
);

const districtSlice = createSlice({
  name: 'districts',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getDistricts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDistricts.fulfilled, (state, action) => {
        state.loading = false;
        state.districts = action.payload;
        state.fetched = true;
      })
      .addCase(getDistricts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.fetched = true;
      });
  },
});

export default districtSlice.reducer;
