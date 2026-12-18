// Converts API and network errors into a simple message and field-level error map for forms.
import axios from 'axios';

/** Convert any API or network error into user-friendly text and optional field errors. */
export function parseApiError(error) {
  if (axios.isAxiosError(error)) {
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
