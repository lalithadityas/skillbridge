export function SkeletonCard({ count = 3 }) {
  return (
    <div className="grid grid-3 gap-6" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card p-6">
          <div className="skeleton h-6 w-2/3 mb-3" />
          <div className="skeleton h-4 w-1/2 mb-4" />
          <div className="skeleton h-4 w-full mb-2" />
          <div className="skeleton h-4 w-5/6" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="card p-6" aria-busy="true" aria-label="Loading table">
      <div className="skeleton h-8 w-full mb-4" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="skeleton h-12 w-full mb-3" />
      ))}
    </div>
  );
}
