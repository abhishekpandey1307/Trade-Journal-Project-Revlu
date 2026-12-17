import type {
  CreateTradeRequest,
  Trade,
  TradesListResponse,
  UpdateTradeRequest,
} from '../../../shared/types';
import { apiClient } from './client';

export async function getTrades(): Promise<TradesListResponse> {
  const { data } = await apiClient.get<TradesListResponse>('/trades');
  return data;
}

export async function createTrade(payload: CreateTradeRequest): Promise<{ trade: Trade }> {
  const { data } = await apiClient.post<{ trade: Trade }>('/trades', payload);
  return data;
}

export async function updateTrade(
  id: string,
  payload: UpdateTradeRequest,
): Promise<{ trade: Trade }> {
  const { data } = await apiClient.patch<{ trade: Trade }>(`/trades/${id}`, payload);
  return data;
}

export async function deleteTrade(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/trades/${id}`);
  return data;
}
