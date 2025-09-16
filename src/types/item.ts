// types/item.ts

// Base item input type for API calls
export type ItemInput = {
  item_name: string;
  serial_number?: string;
  hsn_code?: number;
  warehouse_id: string;
  category_id: number;
  sport_type: string;
  item_label: string;
  item_type: string;
  condition: string;
  purchase_date: string;
  product_value?: string;
  upload_invoice?: File;
  upload_product_description_sheet_url?: File;
  item_description: string;
  product_specification: string;
  product_id: number;
  item_sub_image?: (null | File)[];
};

// Form data type (used in forms before conversion to API format)
export type ItemFormData = {
  item_name: string;
  serial_number?: string;
  hsn_code?: string;
  warehouse_id: string;
  category: string;
  sport_id: string;
  item_label: string;
  item_type: string;
  condition: string;
  purchased_date: Date;
  product_value?: number;
  upload_invoice?: string;
  upload_product_description?: string;
  item_description: string;
  barcode: string;
  item_id: number;
  item_image?: string[];
};

// Item status options
export type ItemStatus = 'in_stock' | 'in_use' | 'lost' | 'maintenance';

// Item condition options
export type ItemCondition = 'new' | 'good' | 'old' | 'damaged';

// Filter options for inventory
export type InventoryFilterOptions = {
  search?: string;
  condition?: ItemCondition | '';
  status?: ItemStatus | '';
  page?: number;
  limit?: number;
};

// API response types
export interface ItemResponse {
  id: number;
  item_name: string;
  serial_number: string;
  hsn_code: string;
  warehouse_id: number;
  category_id: number;
  sport_type: string;
  item_label: string;
  item_type: string;
  condition: ItemCondition;
  purchase_date: string;
  product_value: number;
  upload_invoice: string;
  upload_product_description_sheet: string;
  item_description: string;
  barcode_url: string;
  product_id: string;
  item_sub_image: string[];
}

// Dropdown option type
export interface DropdownOption {
  label: string;
  value: string;
}

// Warehouse type
export interface Warehouse {
  id: number;
  name: string;
  location: string;
}

// Category type
export interface Category {
  id: number;
  name: string;
  description?: string;
}

// Sport type
export interface Sport {
  id: number;
  name: string;
  description?: string;
}

export interface SubCategoryItem {
  id: number;
  item_name: string;
  item_added_by?: number;
  serial_number?: string;
  hsn_code?: string;
  warehouse_id?: number;
  item_description?: string;
  item_brand_id?: number;
  item_model_id?: number;
  item_color_id?: number;
  status?: string;
  category_id?: number;
  sub_category_id?: number;
  item_label?: string;
  item_type?: string;
  product_value?: number;
  upload_invoice_url?: string;
  upload_product_description_sheet_url?: string;
  remarks?: string | null;
  barcode_url?: string;
  barcode_name?: string;
  condition?: string;
  purchase_date?: string;
  sport_type?: string;
  product_id?: string;
  upload_invoice?: string | null;
  upload_product_description_sheet?: string | null;
  is_status?: string;
  is_status_updated_by?: number;
  status_created_by?: string;
  created_at?: string;
  updated_at?: string;
  is_deleted?: boolean;
  deleted_by?: number | null;
  deleted_at?: string | null;
  deleted_reason?: string | null;
  category?: {
    id: number;
    category_name: string;
    item_number: string | null;
    hsn_code: string | null;
    item_label: string | null;
  };
  warehouse?: {
    id: number;
    code: string;
    name: string;
    capacity: string;
    district_id: number;
  };
  images?: { item_sub_image: string }[];
}

export interface StatCardData {
  statusCounts: Record<string, number>;
  conditionCounts: Record<string, number>;
  subCategoryData: {
    id: number;
    category_name: string;
    item_number: string | null;
    hsn_code: string | null;
    consumable_type: string;
    item_label: string;
    sport_id: number;
    remarks: string | null;
    upload_image: string | null;
    is_status: string;
    created_at: string;
    updated_at: string;
  };
}

export interface SubCategoryItemsPaginatedResponse {
  subCategoryItems: SubCategoryItem[];
  pagination: {
    totalItems: number;
    currentPage: number;
    perPage: number;
    totalPages: number;
  };
}
