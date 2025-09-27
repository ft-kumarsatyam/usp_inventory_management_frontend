import api from '@/lib/api';
import { UserProfile } from '@/types/profile';

export const fetchInventoryManager = async (user?: UserProfile | null, districtId?: string) => {
  let endpoint = '';
  try {
    if (user?.user_level === 2) {
      endpoint = '/user?category_id=2';
      if (districtId) {
        endpoint += `&district_id=${districtId}`;
      }
    } else if (user?.user_level === 3 && user?.category_id === 1) {
      endpoint += '/user';
    } else {
      endpoint += '/user?category_id=2';
    }
    const res = await api.get(endpoint);
    return res.data;
  } catch (err) {
    console.error('fetch inventory managers by district', err);
    return { data: { data: [] } };
  }
};

export interface InventoryImage {
  id: number;
  item_sub_image: string;
}

export interface InventoryItem {
  id: number;
  item_name: string;
  product_value: number;
  product_id: string;
  images: InventoryImage[];
  condition?: string;
  verfied?: boolean;
}

export type RequestItems = {
  id: number;
  quantity: number;
};

export type RequestItem = {
  id: number;
  requestItems: RequestItems[];
};
export interface AddedItem {
  id: number;
  request_id: number;
  category_id: number;
  inventory_item_id: number;
  value: number;
  verified: boolean;
  condition: string;
  added_by: number;
  scanned: boolean;
  image_url: string | null;
  issue_status: string;
  created_at: string;
  updated_at: string;
  inventoryItem: InventoryItem;
  request?: RequestItem;
}

export interface FetchAddedItemsResponse {
  count: number;
  total_value: number;
  data: AddedItem[];
}

//Get Add Items
export const fetchAddedItems = async (
  requestId: number,
  subCategoryId?: number
): Promise<FetchAddedItemsResponse> => {
  try {
    const params = subCategoryId ? { sub_category_id: subCategoryId } : {};

    const res = await api.get(`/item-request/added-items-temp/${requestId}`, {
      params,
    });

    return res.data.data;
  } catch (err) {
    console.error('Fetch added items failed:', err);
    throw err;
  }
};

export const fetchViewIssuedItemDetail = async (
  requestId: number,
  subCategoryId?: number
): Promise<FetchAddedItemsResponse> => {
  try {
    const params = subCategoryId ? { sub_category_id: subCategoryId } : {};

    const res = await api.get(`/item-request/issued_items/${requestId}`, {
      params,
    });

    return res.data.data;
  } catch (err) {
    console.error('Fetch view issued item failed:', err);
    throw err;
  }
};

export interface InventoryImage {
  id: number;
  item_sub_image: string;
}

export interface Category {
  id: number;
  category_name: string;
  parent_id: number | null;
  item_number: string | null;
  hsn_code: string | null;
  item_label: string | null;
  subcategories?: {
    id: number;
    category_name: string;
    parent_id: number;
    item_number: string | null;
    hsn_code: string | null;
    item_label: string | null;
  }[];
}

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  capacity: string;
  district_id: number;
}

export interface ItemDetail {
  id: number;
  item_name: string;
  serial_number: string;
  hsn_code: string;
  warehouse_id: number;
  item_description: string;
  category_id: number;
  sub_category_id: number;
  item_label: string;
  item_type: string;
  product_value: number;
  product_specification: string;
  condition: string;
  purchase_date: string;
  sport_type: string;
  product_id: string;
  is_status: string;
  barcode_name: string;
  barcode_url: string;
  category: Category;
  warehouse: Warehouse;
  images: InventoryImage[];
}

export interface CheckItemToAddResponse {
  item: ItemDetail;
  fromDifferentWarehouse: boolean;
}

export const checkItemToAdd = async (productId: string): Promise<CheckItemToAddResponse> => {
  try {
    const res = await api.get('/item-request/product-detail', {
      params: { product_id: productId },
    });
    return res.data as CheckItemToAddResponse;
  } catch (err) {
    console.error('Fetch product detail failed:', err);
    throw err;
  }
};

export interface AddItemPayload {
  request_id: number | undefined;
  category_id: number | undefined;
  inventory_item_id: number | undefined;
  added_by: number | undefined;
  selected_category_id: number | undefined;
}

interface AddItemResponseData {
  created_at: string;
  updated_at: string;
  value: number;
  verified: boolean;
  id: number;
  request_id: number;
  category_id: number;
  inventory_item_id: number;
  added_by: number;
  scanned: boolean;
  image_url: string | null;
  issue_status: string;
}

export interface AddItemResponse {
  success: boolean;
  message: string;
  data: AddItemResponseData;
}

export const addItemToRequest = async (payload: AddItemPayload): Promise<AddItemResponse> => {
  try {
    const res = await api.post('/item-request/add-item', payload);
    return res.data as AddItemResponse;
  } catch (err) {
    console.error('Add item request failed:', err);
    throw err;
  }
};
export interface VerifyCollectPayload {
  requestId: string;
  inventoryItemId: string;
  condition: string;
  remark_by_admin?: string;
  image_url: File[];
}

export interface VerfiyCollectResponse {
  message: string;
}

export const verifyCollection = async (
  payload: VerifyCollectPayload
): Promise<VerfiyCollectResponse> => {
  try {
    const formData = new FormData();
    formData.append('requestId', payload.requestId);
    formData.append('inventoryItemId', payload.inventoryItemId);
    formData.append('condition', payload.condition);

    // Append multiple images
    payload.image_url.forEach((file) => {
      formData.append('image_url', file);
    });

    const res = await api.post('/item-request/verify', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return res.data;
  } catch (err) {
    console.error('Post verify collection failed:', err);
    throw err;
  }
};

export interface FinalCollectionReturnPayload {
  requestId: number;
}

interface FinalCollectionResponse {
  message: string;
}

export const finalCollectionReturn = async (
  payload: FinalCollectionReturnPayload
): Promise<FinalCollectionResponse> => {
  try {
    const res = await api.post('/item-request/final-collection', payload);
    return res.data;
  } catch (err) {
    console.error('Post final return failed:', err);
    throw err;
  }
};

export interface RemoveItemResponse {
  success: boolean;
  message: string;
}

export const removeAddedItem = async (requestId: number): Promise<RemoveItemResponse> => {
  try {
    const res = await api.delete(`/item-request/remove-issued-item/${requestId}`);
    return res.data as RemoveItemResponse;
  } catch (err) {
    console.error('Delete item request failed:', err);
    throw err;
  }
};
