/**
 * Resolve stored avatar paths (e.g. /uploads/avatars/x.jpg) for display.
 * Relative /uploads paths are served via Vite proxy in dev and the API host in prod.
 */
export const resolveAssetUrl = (value) => {
  if (!value || typeof value !== 'string') return null;
  if (/^https?:\/\//i.test(value) || value.startsWith('blob:') || value.startsWith('data:')) {
    return value;
  }
  if (value.startsWith('/')) return value;
  return `/${value}`;
};

export default resolveAssetUrl;
