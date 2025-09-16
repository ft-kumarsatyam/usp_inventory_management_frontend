export interface Request {
  id: string;
  requestId: string;
  requestedBy: {
    id: number;
    name: string;
    email: string;
  };
  requestedByDso?: {
    id: number;
    name: string;
    email: string;
  };
  district_name: {
    id: number;
    name: string;
  };
  requestItems?: {
    quantity?: number;
    allocated_quantity?: number;
  };
  duration: number;
  status: string;
  from_date?: string;
  to_date?: string;
  days_left?: string;
}
export interface FetchRequestResponse {
  data: {
    data: Request[];

    pagination: {
      totalRequests: number;
      currentPage: number;
      perPage: number;
      totalPages: number;
    };
  };
}

export interface FetchRequestParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  item_status?: string;
  ids?: string;
}

export interface RequestResponse {
  action: string;
  remark_by_admin: string;
}

export interface RequestItems {
  id: number;
  request_id: number;
  category_id: number;
  quantity: number;
  return_quantity: number;
  category: {
    id: number;
    category_name: string;
  };
  allocated_count: number;
  allocated_value: number;
}

export interface Updates {
  id: number;
  request_id: number;
  update_type: string;
  update_date: string;
  message: string;
}

export interface RequestData {
  id: number;
  createdAt?: string;
  requestId: string;
  request_by: number;
  activity_name: string;
  purpose_of_use: string;
  from_date: string;
  to_date: string;
  duration: string;
  district_id: string;
  status: string;
  remark_by_admin: string;
  remark_by_inventory: string;
  requestItems: RequestItems[];
  updates: Updates[];
  requestedBy: {
    id: string;
    name: string;
    email: string;
    department?: string;
  };
  requestedByDso?: {
    id: string;
    name: string;
    email: string;
    department?: string;
  };
  district_name: {
    id: number;
    name: string;
  };
  total_items: number;
  total_allocated_value: number;
  total_allocated_count: number;
  total_return_quantity?: number;

  updatedAt?: string;
  allocated_to_date?: string;
  allocated_from_date?: string;
}

export interface FetchRequestById {
  success: boolean;
  data: RequestData;
}
