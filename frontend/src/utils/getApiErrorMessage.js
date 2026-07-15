const DEFAULT_FALLBACK = 'Something went wrong. Please try again.';

const isAxiosStatusMessage = (message) =>
  typeof message === 'string' && /^Request failed with status code \d+$/i.test(message);

/**
 * Extracts a user-facing message from API / Axios errors.
 * Prefers backend `message`, then first validation field error, then a safe fallback.
 */
export function getApiErrorMessage(error, fallback = DEFAULT_FALLBACK) {
  if (!error) return fallback;

  if (typeof error === 'string' && error.trim()) {
    return isAxiosStatusMessage(error) ? fallback : error;
  }

  const data = error.response?.data ?? error.data;
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }

  const fieldErrors = data?.errors ?? error.errors;
  if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
    const first = fieldErrors[0];
    if (typeof first === 'string' && first.trim()) return first;
    if (typeof first?.message === 'string' && first.message.trim()) return first.message;
  }

  if (typeof error.message === 'string' && error.message.trim() && !isAxiosStatusMessage(error.message)) {
    return error.message;
  }

  return fallback;
}

/**
 * Normalizes any thrown value into a consistent API error shape for callers.
 */
export function toApiError(error, fallback = DEFAULT_FALLBACK) {
  const message = getApiErrorMessage(error, fallback);
  const responseData = error?.response?.data;

  return {
    ...error,
    message,
    errors: responseData?.errors ?? error?.errors ?? [],
    status: error?.response?.status ?? error?.status,
  };
}

export default getApiErrorMessage;
