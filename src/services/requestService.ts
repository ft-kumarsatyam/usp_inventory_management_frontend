import api from '@/lib/api';
import {
  FetchRequestById,
  FetchRequestParams,
  FetchRequestResponse,
  RequestResponse,
} from '@/types/request';

export const fetchRequest = async (params: FetchRequestParams): Promise<FetchRequestResponse> => {
  try {
    const res = await api.get('/item-request/all-requests/', { params });
    return res.data;
  } catch (err) {
    console.error('Fetch request Request failed: ', err);
    throw err;
  }
};

export const exportAllRequest = async (params: FetchRequestParams) => {
  try {
    const res = await api.get('item-request/export_requests', { params, responseType: 'blob' });
    return res.data;
  } catch (err) {
    console.error('Error exporting all request');
    throw err;
  }
};

export const requestResponse = async (params: RequestResponse, id: number) => {
  try {
    const res = await api.post(`item-request/${id}/approval`, params);
    return res.data;
  } catch (err) {
    console.error('Error while responding to request');
    throw err;
  }
};

export const requestDetailsById = async (id: number): Promise<FetchRequestById> => {
  try {
    const res = await api.get(`item-request/requests/${id}`);
    return res.data;
  } catch (err) {
    console.error('Fetch request by id Request failed: ', err);
    throw err;
  }
};
export interface FinalIssuePayload {
  from_date: string;
  to_date: string;
  remark_by_inventory: string;
}

export interface FinalIssueResponse {
  message: string;
  data?: unknown;
}

export const finalIssueRequest = async (
  id: number,
  payload: FinalIssuePayload
): Promise<FinalIssueResponse> => {
  try {
    const res = await api.post(`/item-request/request/${id}/final-issue`, payload);
    return res.data;
  } catch (err) {
    console.error('Post final issue request failed:', err);
    throw err;
  }
};
