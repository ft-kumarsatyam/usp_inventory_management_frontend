import api from '@/lib/api';

export interface ProductImage {
  id: number;
  item_sub_image: string;
}

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  capacity: string;
  district_id: number;
}

export interface SubCategory {
  id: number;
  category_name: string;
  parent_id: number;
  item_number: string | null;
  hsn_code: string;
  item_label: string;
}

export interface Category {
  id: number;
  category_name: string;
  parent_id: number | null;
  item_number: string | null;
  hsn_code: string | null;
  item_label: string | null;
  subcategories: SubCategory[];
}

export interface ProductDetails {
  id: number;
  item_name: string;
  item_added_by: number | null;
  serial_number: string;
  hsn_code: string;
  warehouse_id: number;
  item_description: string;
  item_brand_id: number | null;
  item_model_id: number | null;
  item_color_id: number | null;
  status: string;
  category_id: number;
  sub_category_id: number;
  item_label: string;
  item_type: string;
  product_value: number;
  upload_invoice_url: string | null;
  upload_product_description_sheet_url: string | null;
  product_specification: string | null;
  remarks: string | null;
  barcode_url: string | null;
  barcode_name: string | null;
  condition: string;
  purchase_date: string;
  sport_type: string;
  product_id: string;
  upload_invoice: string | null;
  upload_product_description_sheet: string | null;
  is_status: string;
  is_status_updated_by: number;
  status_created_by: string;
  created_at: string;
  updated_by: number;
  created_by: number | null;
  updated_at: string;
  is_deleted: boolean;
  deleted_by: number | null;
  deleted_at: string | null;
  deleted_reason: string | null;
  category: Category;
  warehouse: Warehouse;
  images: ProductImage[];
}

export const fetchProductDetailsById = async (id: number | string): Promise<ProductDetails> => {
  try {
    const response = await api.get(`/inventory/${id}`);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch product details with id:', error);
    throw error;
  }
};
