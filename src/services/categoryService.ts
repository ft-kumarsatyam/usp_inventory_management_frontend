import api from '@/lib/api';

export type Subcategory = {
  sport: string;
  id: number;
  parent_id: number;
  category_name: string;
  item_number: string;
  hsn_code: string;
  consumable_type: string;
  item_label: string;
  sport_id: number;
  remarks: string;
  upload_image: string;
  is_status: string;
  is_deleted: boolean;
  deleted_by: number;
  deleted_at: string;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;
  sport_name?: string;
};

export type Category = {
  id: number;
  parent_id: number;
  category_name: string;
  item_number: string;
  hsn_code: string;
  consumable_type: string;
  item_label: string;
  sport_id: number;
  remarks: string;
  upload_image: string;
  is_status: string;
  is_deleted: boolean;
  deleted_by: number;
  deleted_at: string;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;
  subcategories: Subcategory[];
};

export type CategoryTreeResponse = {
  total: number;
  currentPage: number;
  totalPages: number;
  limit: number;
  data: Category[];
};

export type FetchCategoryParams = {
  page?: number;
  size?: number;
  search?: string;
};

export const fetchCategory = async (
  params?: FetchCategoryParams
): Promise<CategoryTreeResponse | undefined> => {
  try {
    const res = await api.get('/category/tree', {
      params: {
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.size ? { size: params.size } : {}),
        ...(params?.search ? { search: params.search } : {}),
      },
    });
    return res.data;
  } catch (err) {
    console.error('fetch category tree', err);
  }
};

// Type for form submission
export type CreateParentCategoryPayload = {
  category_name: string;
  upload_image: File | string;
  is_status: 'Active' | 'Inactive';
};

export interface CarentCategoryResponse {
  id: number;
  category_name: string;
  is_status: string;
  upload_image: File | string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
}

export interface CreateParentCategoryResponse {
  message: string;
  data: Category;
}

export const createParentCategory = async (
  formData: FormData
): Promise<CreateParentCategoryResponse> => {
  const response = await api.post('/category', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const updateParentCategory = async (
  id: number | undefined,
  formData: FormData
): Promise<CreateParentCategoryResponse> => {
  const response = await api.put(`/category/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const deleteParentCategory = async (id: number): Promise<{ message: string }> => {
  const response = await api.delete(`/category/${id}`);
  return response.data;
};

export type CreateSubCategoryPayload = {
  id: number;
  category_name: string;
  parent_id?: number;
  item_label: string;
  hsn_code?: string;
  sport_id?: string;
  consumable_type: string;
  upload_image: File | string; // string for edit mode, File for new upload
  is_status: 'Active' | 'Inactive';
};

export interface SubCategory {
  id: number;
  category_name: string;
  parent_id: number;
  item_label: string;
  hsn_code?: string;
  sport_id?: string;
  consumable_type: string;
  upload_image: string;
  is_status: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateSubCategoryResponse {
  message: string;
  data: SubCategory;
}

export const createSubCategory = async (formData: FormData): Promise<CreateSubCategoryResponse> => {
  const response = await api.post('/category/sub_category', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const updateSubCategory = async (
  id: number,
  formData: FormData
): Promise<CreateSubCategoryResponse> => {
  const response = await api.put(`/category/sub_category/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const deleteSubCategory = async (id: number): Promise<{ message: string }> => {
  const response = await api.delete(`/category/sub_category/${id}`);
  return response.data;
};
