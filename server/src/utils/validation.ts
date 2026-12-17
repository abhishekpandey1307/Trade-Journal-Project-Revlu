import type { ApiErrorResponse } from '../../../shared/types.js';

/** Convert Zod validation issues into a standard ApiErrorResponse with fieldErrors. */
export function formatZodErrors(
  issues: { path: (string | number)[]; message: string }[],
): ApiErrorResponse {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? '');
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return {
    message: 'Please fix the highlighted fields',
    fieldErrors,
  };
}
