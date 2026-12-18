// API functions for fetching, creating, updating, deleting, and exporting trades using the shared apiClient.
import { apiClient } from './client';

function buildTradeQueryParams(params = {}, includePagination = true) {
  const cleanParams = {};

  if (includePagination) {
    if (params.page) cleanParams.page = params.page;
    if (params.pageSize) cleanParams.pageSize = params.pageSize;
  }
  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.side) cleanParams.side = params.side;
  if (params.tag?.trim()) cleanParams.tag = params.tag.trim();
  if (params.fromDate) cleanParams.fromDate = params.fromDate;
  if (params.toDate) cleanParams.toDate = params.toDate;
  if (params.sortBy) cleanParams.sortBy = params.sortBy;
  if (params.sortOrder) cleanParams.sortOrder = params.sortOrder;

  return cleanParams;
}

export async function getTrades(params = {}, signal) {
  const { data } = await apiClient.get('/trades', {
    params: buildTradeQueryParams(params, true),
    signal,
  });
  return data;
}

export async function exportTradesCsv(params = {}) {
  const { data } = await apiClient.get('/trades/export', {
    params: buildTradeQueryParams(params, false),
    responseType: 'blob',
  });
  return data;
}

export async function createTrade(payload) {
  const { data } = await apiClient.post('/trades', payload);
  return data;
}

export async function updateTrade(id, payload) {
  const { data } = await apiClient.patch(`/trades/${id}`, payload);
  return data;
}

export async function deleteTrade(id) {
  const { data } = await apiClient.delete(`/trades/${id}`);
  return data;
}

export async function getTradeStats({ fromDate, toDate } = {}, signal) {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;

  const { data } = await apiClient.get('/trades/stats', {
    params,
    signal,
  });
  return data;
}
