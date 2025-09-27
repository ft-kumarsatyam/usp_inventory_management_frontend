import api from '@/lib/api';

export type Requester = {
  id: number;
  name: string;
};

export type CategoryRequest = {
  id: number;
  action_type: 'add' | 'update' | 'delete';
  parent_id: number | null;
  category_name: string;
  item_number: string | null;
  hsn_code: string | null;
  consumable_type: string | null;
  item_label: string | null;
  sport_id: number | null | string;
  remarks: string | null;
  upload_image: string | null;
  target_category_id: number | null;
  requested_by: number;
  requested_at: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by: number | null;
  reviewed_at: string | null;
  review_comment: string | null;
  is_deleted: boolean;
  deleted_at: string | null;
  deleted_by: number | null;
  is_status: string;
  created_at: string;
  updated_at: string;
  requester: Requester;
  targetCategory: null;
};

export type CategoryRequestResponse = {
  total: number;
  currentPage: number;
  totalPages: number;
  data: CategoryRequest[];
};

export type FetchCategoryRequestParams = {
  page?: number;
  size?: number;
  search?: string;
};

export const fetchCategoryRequest = async (
  params?: FetchCategoryRequestParams
): Promise<CategoryRequestResponse | undefined> => {
  try {
    const res = await api.get('/category/request', {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.size ? { size: params.size } : {}),
        ...(params?.search ? { search: params.search } : {}),
      },
    });
    return res.data;
  } catch (err) {
    console.error('fetch category request', err);
  }
};

export const updateCategoryRequestStatus = async (id: number, status: 'approved' | 'rejected') => {
  try {
    const payload = { status };
    const res = await api.put(`/category/request/${id}`, payload);
    return res.data;
  } catch (err) {
    console.error('update category request status', err);
    throw err;
  }
};
