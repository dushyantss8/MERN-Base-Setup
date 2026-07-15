import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { resolveAssetUrl } from '@/utils/resolveAssetUrl';

const SIZE_MAP = {
  sm: 32,
  md: 40,
  lg: 72,
  xl: 112,
};

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const Avatar = ({
  src,
  name = '',
  size = 'md',
  className = '',
  alt,
}) => {
  const [failed, setFailed] = useState(false);
  const dimension = SIZE_MAP[size] || SIZE_MAP.md;
  const resolved = resolveAssetUrl(src);
  const showImage = Boolean(resolved) && !failed;

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <span
      className={clsx('app-avatar', `app-avatar--${size}`, className)}
      style={{ width: dimension, height: dimension, fontSize: dimension * 0.34 }}
      aria-hidden={!alt}
      title={alt || name}
    >
      {showImage ? (
        <img
          src={resolved}
          alt={alt || name || 'User avatar'}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="app-avatar__initials">{getInitials(name)}</span>
      )}
    </span>
  );
};

export default Avatar;
