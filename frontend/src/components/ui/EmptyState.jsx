import { Inbox, AlertTriangle } from 'lucide-react';
import Button from './Button';

export const EmptyState = ({
  title = 'Nothing here yet',
  description = 'When there is data to show, it will appear in this space.',
  actionLabel,
  onAction,
  icon: Icon = Inbox,
}) => (
  <div className="text-center py-5 px-3">
    <div
      className="d-inline-flex align-items-center justify-content-center mb-3"
      style={{
        width: 56,
        height: 56,
        borderRadius: 16,
        background: 'var(--color-primary-soft)',
        color: 'var(--color-primary)',
      }}
    >
      <Icon size={28} />
    </div>
    <h3 className="h5 mb-2">{title}</h3>
    <p className="text-muted mb-4 mx-auto" style={{ maxWidth: 360 }}>
      {description}
    </p>
    {actionLabel && onAction && (
      <Button variant="brand" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export const ErrorState = ({
  title = 'Something went wrong',
  description = 'We could not load this content. Please try again.',
  onRetry,
}) => (
  <EmptyState
    title={title}
    description={description}
    icon={AlertTriangle}
    actionLabel={onRetry ? 'Try again' : undefined}
    onAction={onRetry}
  />
);

export default EmptyState;
