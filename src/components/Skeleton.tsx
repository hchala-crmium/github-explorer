import './Skeleton.css';

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
}

export function Skeleton({
  className = '',
  width,
  height = '1em',
  borderRadius = '4px',
}: SkeletonProps) {
  const style: React.CSSProperties = {
    width: width ?? '100%',
    height,
    borderRadius,
  };

  return <div className={`skeleton ${className}`.trim()} style={style} />;
}

export function UserCardSkeleton() {
  return (
    <div className="user-card-skeleton">
      <Skeleton width={64} height={64} borderRadius="50%" />
      <div className="user-card-skeleton-content">
        <Skeleton width="60%" height={24} />
        <Skeleton width="40%" height={16} />
      </div>
    </div>
  );
}

export function RepoCardSkeleton() {
  return (
    <div className="repo-card-skeleton">
      <Skeleton width="60%" height={20} />
      <Skeleton width="100%" height={14} />
      <div className="repo-card-skeleton-meta">
        <Skeleton width={64} height={16} />
        <Skeleton width={64} height={16} />
      </div>
    </div>
  );
}

export function IssueCardSkeleton() {
  return (
    <div className="issue-card-skeleton">
      <Skeleton width="80%" height={18} />
      <Skeleton width="40%" height={14} />
      <Skeleton width="100%" height={12} />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="profile-skeleton">
      <Skeleton width={120} height={120} borderRadius="50%" />
      <div className="profile-skeleton-content">
        <Skeleton width={200} height={32} />
        <Skeleton width={150} height={40} />
        <Skeleton width="100%" height={60} />
      </div>
    </div>
  );
}
