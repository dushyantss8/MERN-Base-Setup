import Skeleton from 'react-loading-skeleton';

const SkeletonBlock = ({ count = 1, height = 120, className }) => (
  <div className={`skeleton-theme ${className || ''}`}>
    <Skeleton count={count} height={height} borderRadius={12} />
  </div>
);

export default SkeletonBlock;
