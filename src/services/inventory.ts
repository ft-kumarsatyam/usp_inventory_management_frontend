import api from '@/lib/api';
import {
  FetchSubCategoriesWithCountParams,
  FetchSubCategoriesWithCountResponse,
} from '@/types/DSO/inventory';

// fetching inventory with item count
export const fetchSubCategoriesWithItemsCount = async (
  params?: FetchSubCategoriesWithCountParams
): Promise<FetchSubCategoriesWithCountResponse> => {
  try {
    const res = await api.get('/inventory/get_sub_category_with_items_count', { params });
    return res.data;
  } catch (err) {
    console.error('Fetch subcategories with items count failed:', err);
    throw err;
  }
};

export interface SubCategoryImage {
  item_sub_image: string;
}

export interface SubCategoryItem {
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

export interface SubCategoryWithItems {
  id: number;
  parent_id: number;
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
  subCategoryItems: SubCategoryItem[];
  pagination: Pagination;
}

export interface SubCategoryItemQueryParams {
  condition?: string;
  product_id?: string;
  search?: string;
  is_status?: string;
  page?: number;
  limit?: number;
  district_id?: number;
}

// fetching sub category with item id
export const fetchSubCategoryWithItemId = async (
  subCategoryId: number | string,
  params?: SubCategoryItemQueryParams
): Promise<SubCategoryWithItems> => {
  try {
    const response = await api.get(`/inventory/get_sub_category_with_items_data/${subCategoryId}`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error('Failed to fetch subcategory with items:', error);
    throw error;
  }
};

// delete sub category with item id
export const deleteSubCategoryWithItemId = async (
  subCategoryId: number | string
): Promise<{ message: string }> => {
  try {
    const response = await api.delete(`/inventory/${subCategoryId}`);
    return response.data;
  } catch (error) {
    console.error('Failed to delete subcategory with items id:', error);
    throw error;
  }
};

// export data csv format service for inventory by subcategory id
export const exportInventoryBySubCategory = async ({
  subCategoryId,
  condition,
  itemName,
  is_status,
  ids,
  district_id,
}: {
  subCategoryId: string | number;
  condition?: string;
  itemName?: string;
  is_status?: string;
  ids?: string;
  district_id?: string;
}) => {
  try {
    const res = await api.get(`/inventory/export-sub-category/${subCategoryId}`, {
      params: {
        condition,
        item_name: itemName,
        ids,
        is_status,
        district_id,
      },
    });
    return res.data;
  } catch (err) {
    console.error('Error exporting inventory by sub-category', err);
    throw err;
  }
};

// export data in CSV format for inventory
export const exportInventory = async ({
  itemLabel,
  itemType,
  categoryName,
  sortOrder,
  warehouseCode,
  sportId,
  ids,
}: {
  itemLabel?: string;
  itemType?: string;
  categoryName?: string;
  sortOrder?: string;
  warehouseCode?: string;
  sportId?: number;
  ids?: string;
}) => {
  try {
    const res = await api.get('/inventory/export', {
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

export const fetchItemStats = async () => {
  try {
    const res = await api.get('/inventory/get_items_count_for_all_items');
    return res.data;
  } catch (err) {
    console.error('Could not find items', err);
  }
};

interface districtWiseInventory {
  district_id: number;
  district_name: string;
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
}

export interface FetchDistrictWiseInventoryResponse {
  data: districtWiseInventory[];
  total: 3;
  totalPages: 1;
  currentPage: 1;
}
export interface FetchDistrictWiseInventoryParams {
  page?: number;
  limit?: number;
  search?: string;
  district_id?: string;
}

export const fetchDistrictInventory = async (
  params: FetchDistrictWiseInventoryParams
): Promise<FetchDistrictWiseInventoryResponse> => {
  try {
    const res = await api.get('/inventory/get_district_with_items_count', { params });
    return res.data;
  } catch (err) {
    console.error('Fetch district wise inventory failed', err);
    throw err;
  }
};

export const exportDistrictWiseInventory = async ({
  itemLabel,
  consumable_type,
  categoryName,
  sortOrder,
  warehouseCode,
  sportId,
  ids,
  search,
}: {
  itemLabel?: string;
  consumable_type?: string;
  categoryName?: string;
  sortOrder?: string;
  warehouseCode?: string;
  sportId?: number;
  ids?: string;
  search?: string;
}) => {
  try {
    const res = await api.get('/inventory/export_district_with_items_count', {
      params: {
        item_label: itemLabel,
        consumable_type: consumable_type,
        category_name: categoryName,
        sort_order: sortOrder,
        warehouse_code: warehouseCode,
        sport_id: sportId,
        ids,
        search,
      },
      responseType: 'blob',
    });
    return res.data;
  } catch (err) {
    console.error('Error exporting district wise inventory', err);
    throw err;
  }
};
