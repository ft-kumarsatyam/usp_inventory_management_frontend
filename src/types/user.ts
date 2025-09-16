// move this to a shared file, like types/user.ts
export interface UserInput {
  name: string;
  email: string;
  password: string;
  category_id: number;
  phone: string;
  district_id?: number | string;
  assigned_warehouse_ids?: number[] | string[];
  state_id?: number;
}

export interface AdminWarehouse {
  id: number;
  userId: number;
  warehouseId: number;
  assigned_by: number;
  is_status: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  Warehouse: {
    id: number;
    code: string;
    name: string;
    address: string;
    lat: number;
    long: number;
    upload_image: string | null;
    is_status: boolean;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
  };
  warehouseRequest: {
    id: number;
    code: string;
    name: string;
    address: string;
    lat: number;
    long: number;
    upload_image: string | null;
    is_status: boolean;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
  };
}

export interface UserGetDataResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  image_url: string | null;
  user_level: number;
  category_id: number | string;
  client_id: number | null;
  cluster_id: number | null;
  district_id: number | null | string;
  state_id: number | null;
  venue_id: number | null;
  org_pwd: string | null;
  password_hash: string;
  remember_token: string | null;
  activated: string | number;
  created_at: string;
  created_by: number;
  adminWarehouses: AdminWarehouse[];
  adminWarehouseRequest?: AdminWarehouse[];
  action_type?: string;
  district?: string;
  status?: string;
}

export interface FetchUsersResponse {
  data: UserGetDataResponse[];
  total: number;
  total_pages: number;
  current_page: number;
}

export interface FetchUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  district_id?: number | string;
  category_id?: number;
}
