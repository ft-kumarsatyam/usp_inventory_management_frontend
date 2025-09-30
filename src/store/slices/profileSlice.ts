import api from '@/lib/api';
import { UserProfile, ProfileApiResponse } from '@/types/profile';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Hydrate from localStorage if available
const localProfile = typeof window !== 'undefined' ? localStorage.getItem('profile') : null;
const initialUser = localProfile ? (JSON.parse(localProfile) as UserProfile) : null;

export const fetchProfile = createAsyncThunk<ProfileApiResponse>(
  'profile/fetchProfile',
  async () => {
    const response = await api.get<ProfileApiResponse>('/auth/profile');
    // Persist to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('profile', JSON.stringify(response.data.data.user));
    }
    return response.data;
  }
);

// Profile slice state
interface ProfileState {
  user: UserProfile | null;
  message: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProfileState = {
  user: initialUser,
  message: null,
  loading: false,
  error: null,
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfile(state) {
      state.user = null;
      state.message = null;
      state.loading = false;
      state.error = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('profile');
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload.data.user;
        state.message = action.payload.message;
        state.loading = false;
        if (typeof window !== 'undefined') {
          localStorage.setItem('profile', JSON.stringify(action.payload.data.user));
        }
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch profile';
      });
  },
});

export const { clearProfile } = profileSlice.actions;
export default profileSlice.reducer;
