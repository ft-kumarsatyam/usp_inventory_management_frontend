// services/inventory-manager/addItemService.ts
import api from '@/lib/api';

export interface InventoryItem {
  id: number;
  item_name: string;
  item_added_by: number;
  serial_number: string;
  hsn_code: string;
  warehouse_id: number;
  item_description: string;
  item_brand_id: number;
  item_model_id: number;
  item_color_id: number;
  category_id: number;
  sub_category_id: number;
  item_label: string;
  item_type: string;
  product_value: number;
  upload_invoice_url: string;
  upload_product_description_sheet_url: string | null;
  remarks: string;
  barcode_url: string;
  barcode_name: string;
  condition: string;
  purchase_date: string;
  sport_type: string;
  product_id: number;
  upload_invoice: string;
  upload_product_description_sheet: string | null;
  is_status: boolean;
  is_status_updated_by: number;
  status_created_by: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  deleted_by: number | null;
  deleted_at: string | null;
  deleted_reason: string | null;
  images: Array<{
    id: number;
    item_sub_image: string;
  }>;
}

export interface InventoryResponse {
  data: InventoryItem[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    perPage: number;
  };
}

export interface InventoryFilters {
  page?: number;
  limit?: number;
  product_id?: string;
  item_name?: string;
  condition?: string;
  is_status?: string;
}

// add item Service
export const addItemService = async (formData: FormData) => {
  const response = await api.post('/inventory', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// update item Service
export const updateItemService = async (id: string | number, formData: FormData) => {
  const response = await api.put(`/inventory/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
