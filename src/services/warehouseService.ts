import api from '@/lib/api';
import { warehouseFormSchemaFields } from '@/schemas';
export interface FetchAssignedWarehouseResponse {
  id: number;
  name: string;
  code: string;
}
export type WarehouseApiResponse = warehouseFormSchemaFields & {
  adminWarehouses?: {
    Admin?: {
      name: string;
    };
  }[];
  assignedAdmins?: {
    Admin?: {
      id: number;
      name: string;
      email: string;
      user_level: number;
      category_id: number;
      activated: string;
    };
  }[];
  district: {
    id: string | number;
    name?: string;
  };
  action_type?: string;
  status?: string;
};

export type FetchWarehouseRequestParams = {
  page?: number;
  limit?: number;
};

export type FetchWarehouseRequestResponse = {
  data: WarehouseApiResponse[];
  total: number;
  total_pages: number;
  current_page: number;
  limit: number;
};

export type FetchWarehouseSubCategoriesWithCountParams = {
  item_label?: string;
  sort_order?: string;
  sport_id?: string;
  consumable_type?: string;
  page?: number;
  limit?: number;
};

export type FetchWarehouseSubCategoriesDataResponse = {
  id: number;
  parent_id: number;
  category_name: string;
  item_number: string | null;
  hsn_code: string;
  consumable_type: string;
  item_label: string;
  sport_id: number | null; // fixed
  remarks: string | null;
  upload_image: string;
  is_status: string;
  created_at: string;
  updated_at: string;
  totalItems: number;
  statusCounts: {
    'In use': number;
    'In stock': number;
    Scrap: number;
    Lost: number;
  };
  conditionCounts: {
    New: number;
    Used: number;
    Damaged: number;
  };
};
export interface SubCategoryImage {
  item_sub_image: string;
}
export type FetchWarehouseSubCategoriesWithCountResponse = {
  data: FetchWarehouseSubCategoriesDataResponse[];
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
};

export interface WarehouseSubCategoryItem {
  id: number;
  item_name: string;
  product_id: string;
  is_status: string;
  condition: string;
  created_at: string;
  updated_at: string;
  images: SubCategoryImage[];
}

export interface Pagination {
  totalItems: number;
  currentPage: number;
  perPage: number;
  totalPages: number;
}

export interface WarehouseSubCategoryImage {
  item_sub_image: string;
}

export interface WarehouseSubCategoryItemQueryParams {
  condition?: string;
  product_id?: string;
  search?: string;
  is_status?: string;
  page?: number;
  limit?: number;
}

export interface FetchWarehouseSubCategoryStatsResponse {
  totalResults: number;
  statusCounts: {
    [status: string]: number;
  };
  conditionCounts: {
    [condition: string]: number;
  };
  subCategoryData: {
    id: number;
    category_name: string;
    item_number: string | null;
    hsn_code: string;
    consumable_type: string;
    item_label: string;
    sport_id: number;
    remarks: string | null;
    upload_image: string;
    is_status: string;
    created_at: string;
    updated_at: string;
  };
}

export const fetchWarehouse = async (params?: {
  district_id?: number;
  search?: string;
}): Promise<FetchAssignedWarehouseResponse[]> => {
  try {
    const res = await api.get('/warehouse/assigned', { params });
    return res.data.data;
  } catch (err) {
    console.error('Fetch assigned warehouse failed:', err);
    throw err;
  }
};

export const exportWarehouse = async ({
  search,
  district_id,
  ids,
}: {
  search?: string;
  district_id?: string;
  ids?: string;
}) => {
  try {
    const res = await api.get('warehouse/export_warehouses', {
      params: {
        search,
        district_id,
        ids,
      },
      responseType: 'blob',
    });
    return res.data;
  } catch (err) {
    console.error('Error exporting warehouse', err);
    throw err;
  }
};

export const fetchWarehouseStats = async () => {
  try {
    const res = await api.get('/warehouse/stats');
    return res.data;
  } catch (err) {
    console.error('fetch warehouse stats', err);
  }
};

export const fetchWarehouseWithId = async (id: number | string): Promise<WarehouseApiResponse> => {
  try {
    const response = await api.get(`/warehouse/${id}`);
    return response.data.data;
  } catch (error) {
    console.error(`Failed to fetch warehouse with id:${id}`);
    throw error;
  }
};

export const fetchWarehouseRequest = async (
  params?: FetchWarehouseRequestParams
): Promise<FetchWarehouseRequestResponse> => {
  try {
    const response = await api.get('/warehouse/request', params ? { params } : {});
    return response?.data?.data;
  } catch (error) {
    console.error('Failed to fetch warehouse request');
    throw error;
  }
};

export const updateWarehouseRequestStatus = async (id: number, status: 'approved' | 'rejected') => {
  try {
    const payload = { status };
    const res = await api.put(`/warehouse/request/${id}`, payload);
    return res.data;
  } catch (err) {
    console.error('Warehouse approve request failed', err);
  }
};

export const fetchWarehouseItemStats = async (id: number) => {
  try {
    const res = await api.get(`/warehouse/get_items_count/${id}`);
    return res.data;
  } catch (err) {
    console.error('Could not find warehouse with given id', err);
  }
};

export const fetchWarehouseSubCategoriesWithItemsCount = async (
  id: number,
  params?: FetchWarehouseSubCategoriesWithCountParams
): Promise<FetchWarehouseSubCategoriesWithCountResponse> => {
  try {
    const res = await api.get<FetchWarehouseSubCategoriesWithCountResponse>(
      `warehouse/get_sub_category_with_items_count/${id}`,
      { params }
    );
    return res.data;
  } catch (err) {
    console.error('Fetch warehouse sub categories with items count failed:', err);
    throw err;
  }
};

export const exportWarehouseSubCategory = async ({
  warehouseId,
  itemLabel,
  itemType,
  categoryName,
  sortOrder,
  warehouseCode,
  sportId,
  ids,
}: {
  warehouseId?: string;
  itemLabel?: string;
  itemType?: string;
  categoryName?: string;
  sortOrder?: string;
  warehouseCode?: string;
  sportId?: number;
  ids?: string;
}) => {
  try {
    const res = await api.get(`/warehouse/export_subcategory_items/${warehouseId}`, {
      params: {
        item_label: itemLabel,
        consumable_type: itemType,
        category_name: categoryName,
        sort_order: sortOrder,
        warehouse_code: warehouseCode,
        sport_id: sportId,
        ids,
      },
      responseType: 'blob',
    });
    return res.data;
  } catch (err) {
    console.error('Error exporting inventory', err);
    throw err;
  }
};

export const warehouseSubCategoryStatsByIdService = async (
  warehouse_id: number,
  subCategoryId: number | string,
  params?: WarehouseSubCategoryItemQueryParams
): Promise<FetchWarehouseSubCategoryStatsResponse> => {
  try {
    const res = await api.get(`warehouse/get_sub_category_with_items_stats/${warehouse_id}`, {
      params: {
        sub_category_id: subCategoryId,
        ...params,
      },
    });
    return res.data.data;
  } catch (err) {
    console.error('Fetch users failed:', err);
    throw err;
  }
};

export interface ItemImage {
  item_sub_image: string;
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
  images: ItemImage[];
  warehouse: {
    district_id: number;
  };
}

export interface Category {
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
  subCategoryItems: SubCategoryItem[];
  pagination: Pagination;
}

export interface Pagination {
  totalItems: number;
  currentPage: number;
  perPage: number;
  totalPages: number;
}

export const fetchWarehouseSubCategoryWithItemId = async (
  warehouseId: number | string,
  subCategoryId: number | string,
  params?: WarehouseSubCategoryItemQueryParams
): Promise<Category> => {
  try {
    const response = await api.get(`/warehouse/get_items_by_warehouse/${warehouseId}`, {
      params: {
        sub_category_id: subCategoryId,
        ...params,
      },
    });
    return response.data.data.data[0];
  } catch (error) {
    console.error('Failed to fetch subcategory with items:', error);
    throw error;
  }
};

export const exportWarehouseSubCategoryItems = async ({
  warehouseId,
  sub_category_id,
  condition,
  itemName,
  ids,
  is_status,
}: {
  warehouseId: string | number;
  sub_category_id: string | number;
  condition?: string;
  itemName?: string;
  ids?: string;
  is_status?: string;
}) => {
  try {
    const res = await api.get(`warehouse/export_items_by_warehouse/${warehouseId}`, {
      params: {
        sub_category_id,
        condition,
        item_name: itemName,
        ids,
        is_status,
      },
    });
    return res.data;
  } catch (err) {
    console.error('Error exporting inventory by sub-category', err);
    throw err;
  }
};
