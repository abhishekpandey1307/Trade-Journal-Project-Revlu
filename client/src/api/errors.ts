import axios from 'axios';
import type { ApiErrorResponse } from '../../../shared/types';

export interface ParsedApiError {
  message: string;
  fieldErrors: Record<string, string>;
}

/** Convert any API or network error into user-friendly text and optional field errors. */
export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const data = error.response?.data;
    if (data && typeof data.message === 'string') {
      return {
        message: data.message,
        fieldErrors: data.fieldErrors ?? {},
      };
    }

    if (error.code === 'ERR_NETWORK') {
      return {
        message: 'Cannot reach the server. Please check your connection and try again.',
        fieldErrors: {},
      };
    }

    return {
      message: error.message || 'Request failed. Please try again.',
      fieldErrors: {},
    };
  }

  if (error instanceof Error) {
    return { message: error.message, fieldErrors: {} };
  }

  return { message: 'An unexpected error occurred.', fieldErrors: {} };
}
