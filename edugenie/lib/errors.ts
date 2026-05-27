/**
 * Extracts a safe, user-facing error message from an unknown catch value.
 * Prevents leaking stack traces or internal details in API responses.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
}
