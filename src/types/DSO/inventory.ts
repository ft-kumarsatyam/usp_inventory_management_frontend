export interface FetchSubCategoriesWithCountParams {
  item_label?: string;
  district_id?: number;
  category_name?: string;
  sort_order?: string;
  warehouse_code?: string;
  sport_id?: number;
  consumable_type?: string;
  page?: number;
  limit?: number;
}

export interface FetchSubCategoriesDataResponse {
  total: number;
  total_pages: number | undefined;
  current_page: number;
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

export interface FetchSubCategoriesWithCountResponse {
  data: FetchSubCategoriesDataResponse[];
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}
