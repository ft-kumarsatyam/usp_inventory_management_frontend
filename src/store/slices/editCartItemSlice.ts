import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { editItemCart, editItemCartResponse } from '@/services/endUserService';
import { AxiosError } from 'axios';

interface SelectedItem {
  id: number | null;
  categoryId: number | null;
  subCategoryId: number | null;
  quantityNeeded: number;
  availableQty: number;
}

interface EditItemCartState {
  data: editItemCartResponse | null;
  loading: boolean;
  error: string | null;
  isEditing: boolean;
  selectedItem: SelectedItem;
}

const initialState: EditItemCartState = {
  data: null,
  loading: false,
  error: null,
  isEditing: false,
  selectedItem: {
    id: null,
    categoryId: null,
    subCategoryId: null,
    quantityNeeded: 0,
    availableQty: 0,
  },
};

export const editItem = createAsyncThunk<
  editItemCartResponse,
  { id: number; quantity: number; category_id: number },
  { rejectValue: string }
>('editItemCart/edit', async ({ id, quantity, category_id }, { rejectWithValue }) => {
  try {
    const response = await editItemCart(id, { quantity, category_id });
    return response;
  } catch (err) {
    const error = err as AxiosError;
    return rejectWithValue(error.message || 'Failed to edit item in cart');
  }
});

const editCartItem = createSlice({
  name: 'editItemCart',
  initialState,
  reducers: {
    resetEditItemCart: () => initialState,
    setIsEditing: (state, action) => {
      state.isEditing = action.payload;
    },
    setSelectedItem: (state, action) => {
      state.selectedItem = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(editItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editItem.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;

        state.selectedItem.quantityNeeded = action.payload.quantity;
        state.selectedItem.categoryId = action.payload.category_id;
        state.selectedItem.availableQty = action.payload.availableStock;
      })
      .addCase(editItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { resetEditItemCart, setIsEditing, setSelectedItem } = editCartItem.actions;
export default editCartItem.reducer;
