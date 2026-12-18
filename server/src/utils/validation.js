// Turns Zod validation errors into a clean { message, fieldErrors } object for the frontend.
/** Convert Zod validation issues into a standard error payload with fieldErrors. */
export function formatZodErrors(issues) {
  const fieldErrors = {};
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
