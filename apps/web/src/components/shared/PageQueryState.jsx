import LoadingSpinner from '@/components/ui/LoadingSpinner';
import ErrorMessage from '@/components/ui/ErrorMessage';
import EmptyState from '@/components/ui/EmptyState';
import { SkeletonCard, SkeletonTable } from '@/components/shared/SkeletonLoader';

export default function PageQueryState({
  isLoading,
  isError,
  error,
  isEmpty,
  emptyProps,
  onRetry,
  loadingLabel = 'Loading...',
  skeleton = null,
  children,
}) {
  if (isLoading) {
    if (skeleton === 'table') return <SkeletonTable />;
    if (skeleton === 'cards') return <SkeletonCard />;
    return <LoadingSpinner size="lg" label={loadingLabel} />;
  }

  if (isError) {
    return (
      <ErrorMessage
        message={error?.message || 'Something went wrong. Please try again.'}
        onRetry={onRetry}
      />
    );
  }

  if (isEmpty) {
    return <EmptyState {...emptyProps} />;
  }

  return children;
}
