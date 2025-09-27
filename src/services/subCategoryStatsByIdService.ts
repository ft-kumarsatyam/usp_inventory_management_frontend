import api from '@/lib/api';

export interface FetchSubCategoryStatsResponse {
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

export const subCategoryStatsByIdService = async (
  sub_category_id: number,
  district_id?: number | null
): Promise<FetchSubCategoryStatsResponse> => {
  try {
    const res = await api.get(`/inventory/get_items_count/${sub_category_id}`, {
      params: district_id ? { district_id } : {},
    });
    return res.data;
  } catch (err) {
    console.error('Fetch users failed:', err);
    throw err;
  }
};
