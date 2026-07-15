import toast from 'react-hot-toast';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const toMessage = (messageOrError, fallback) => {
  if (typeof messageOrError === 'string') return messageOrError;
  return getApiErrorMessage(messageOrError, fallback);
};

export const notify = {
  success: (message) => toast.success(message),
  error: (messageOrError, fallback = 'Something went wrong. Please try again.') =>
    toast.error(toMessage(messageOrError, fallback)),
  info: (message) => toast(message),
  loading: (message) => toast.loading(message),
  dismiss: (id) => toast.dismiss(id),
  promise: (promise, messages) => toast.promise(promise, messages),
};

export default notify;
