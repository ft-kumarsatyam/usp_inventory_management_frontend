import api from '@/lib/api';
import { CategoryTreeResponse } from './categoryService';

export interface Warehouse {
  id: number;
  district_id: number;
}

export interface SubCategoryItem {
  id: number;
  item_name: string;
  product_id: string;
  is_status: string;
  condition: string;
  sub_category_id: number;
  created_at: string;
  updated_at: string;
  warehouse: Warehouse;
}

export interface ParentCategory {
  id: number;
  category_name: string;
  upload_image: string;
  is_status: string;
}

export interface Quantity {
  totalItems: number;
}

export interface SubCategory {
  id: number;
  parent_id: number;
  category_name: string;
  item_number: string | null;
  hsn_code: string;
  consumable_type: string;
  item_label: string;
  sport_id: number | null;
  remarks: string | null;
  upload_image: string;
  is_status: string;
  created_at: string;
  updated_at: string;
  parent: ParentCategory;
  subCategoryItems: SubCategoryItem[];
  quantity: Quantity;
}

export interface productResponse {
  data: SubCategory[];
  pagination: {
    totalSubCategories: number;
    currentPage: number;
    perPage: number;
    totalPages: number;
  };
}

export interface FetchProductsParams {
  search?: string;
  item_label?: string;
  item_type?: string;
  sport_id?: number;
  category_id?: number;
}

export const fetchProducts = async (
  districtId: number,
  params?: FetchProductsParams
): Promise<productResponse> => {
  try {
    const res = await api.get(`/item-request/items/${districtId}`, {
      params,
    });
    return res.data;
  } catch (err) {
    console.error('Fetch products failed:', err);
    throw err;
  }
};

export interface AddToCartPayload {
  userId: number;
  category_id: number;
  quantity: number;
  district_id: number | null | undefined;
}

export interface AddToCartResponse {
  success: boolean;
  message: string;
  data: {
    cart: {
      id: number;
      user_id: number;
      district_id: number;
      status: string;
      created_at: string;
      updated_at: string;
    };
    item: {
      id: number;
      cart_id: number;
      category_id: number;
      quantity: number;
      createdAt: string;
      updatedAt: string;
    };
  };
}

export const addItemsToCart = async (payload: AddToCartPayload): Promise<AddToCartResponse> => {
  try {
    const res = await api.post('/item-request/add-items-to-cart', payload);
    return res.data;
  } catch (err) {
    console.error('Add to cart failed:', err);
    throw err;
  }
};

export interface SubCategoryItem {
  category_name: string;
  parent_id: number;
}

export interface CartItem {
  id?: number;
  cart_id?: number;
  category_id?: number;
  quantity: number;
  createdAt?: string;
  updatedAt?: string;
  sub_category_item: SubCategoryItem;
}

export interface Cart {
  id: number;
  user_id: number;
  activity_name: string | null;
  purpose_of_use: string | null;
  from_date: string | null;
  to_date: string | null;
  district_id: number;
  status: string;
  created_at: string;
  updated_at: string;
  cartItems: CartItem[];
  total_quantity: number;
}

export const getAddedItemsToCart = async (): Promise<Cart[]> => {
  try {
    const res = await api.get<Cart[]>('/item-request/get-added-items-to-cart');
    return res.data;
  } catch (err) {
    console.error('Fetching cart items failed:', err);
    throw err;
  }
};

export interface CartPayload {
  district_id: number;
  activity_name: string;
  purpose_of_use: string;
  from_date: string;
  to_date: string;
}

export interface RequestCartItemsPayload {
  userId: number | undefined;
  cartPayload: CartPayload;
}

export const requestCartItems = async (payload: RequestCartItemsPayload): Promise<void> => {
  try {
    await api.post('/item-request/request-cart-items', payload);
  } catch (err) {
    console.error('Requesting cart items failed:', err);
    throw err;
  }
};
export interface RequestItem {
  quantity: number;
}

export interface District {
  id: number;
  name: string;
}

export interface MyRequest {
  id: number;
  requestId: string;
  requested_by: number;
  activity_name: string;
  purpose_of_use: string;
  from_date: string;
  to_date: string;
  duration: number;
  district_id: number;
  status: string;
  item_status?: string;
  remark_by_admin: string | null;
  remark_by_inventory: string | null;
  createdAt: string;
  updatedAt: string;
  requestItems: RequestItem[];
  district_name: District;
}

export interface Pagination {
  totalRequests: number;
  currentPage: number;
  perPage: number;
  totalPages: number;
}

export interface MyRequestsResponse {
  success: boolean;
  data: {
    data: MyRequest[];
    pagination: Pagination;
  };
}

export interface FetchMyRequestsParams {
  page?: number;
  limit?: number;
}

export const getMyRequests = async (
  params: FetchMyRequestsParams = {}
): Promise<MyRequestsResponse> => {
  try {
    const res = await api.get<MyRequestsResponse>('/item-request/my-requests', {
      params,
    });
    return res.data;
  } catch (err) {
    console.error('Fetching My Requests failed:', err);
    throw err;
  }
};

export const fetchCatgeoryTree = async (districtId: number): Promise<CategoryTreeResponse> => {
  try {
    const res = await api.get<CategoryTreeResponse>(
      `/item-request/category-tree-with-stock?districtId=${districtId}`
    );
    return res.data;
  } catch (err) {
    console.error('Fetching catgeory tree failed', err);
    throw err;
  }
};

export interface getQuantityResponse {
  sub_category_id: number;
  quantity: number;
}

export const getQuantity = async (
  districtId: number | null,
  subCategoryId: number | null
): Promise<getQuantityResponse> => {
  try {
    const res = await api.get<getQuantityResponse>(
      `/item-request/subcategory-quantity?districtId=${districtId}&subCategoryId=${subCategoryId}`
    );
    return res.data;
  } catch (err) {
    console.error('Fetching items quantity fail', err);
    throw err;
  }
};

export interface removeItemCartResponse {
  success: boolean;
  message: string;
}

export const removeItemCart = async (id: number): Promise<removeItemCartResponse> => {
  try {
    const res = await api.delete<removeItemCartResponse>(`/item-request/remove-cart-item/${id}`);
    return res.data;
  } catch (err) {
    console.error('Failed to remove item from cart:', err);
    throw err;
  }
};

export interface editItemCartResponse {
  category_id: number;
  quantity: number;
  availableStock: number;
}

export const editItemCart = async (
  id: number,
  body: { quantity: number; category_id: number }
): Promise<editItemCartResponse> => {
  try {
    const res = await api.put<editItemCartResponse>(`/item-request/edit-cart-item/${id}`, body);
    return res.data;
  } catch (err) {
    console.error('Failed to edit item in cart:', err);
    throw err;
  }
};

export const cancelRequest = async (id: number): Promise<removeItemCartResponse> => {
  try {
    const res = await api.put<removeItemCartResponse>(`/item-request/cancel-request/${id}`);
    return res.data;
  } catch (err) {
    console.error('Failed to cancel item request:', err);
    throw err;
  }
};
export interface District {
  id: number;
  name: string;
}

export interface UpcomingReturnData {
  requestId: string;
  to_date: string;
  from_date: string;
  district_name: District;
  upcoming_return: string | null | number;
}

export interface UpcomingReturnResponse {
  success: boolean;
  data: {
    data: UpcomingReturnData;
  };
}

export const getUpcomingReturnDetails = async (): Promise<UpcomingReturnResponse> => {
  try {
    const res = await api.get<UpcomingReturnResponse>('/item-request/all-upcoming-return');
    return res.data;
  } catch (err) {
    console.error('Failed to get upcoming return details:', err);
    throw err;
  }
};
