interface ProductGridSkeletonProps {
  count?: number;
  horizontal?: boolean;
}

function SkeletonCard() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-border/60 bg-card shadow-card">
      <div className="shimmer aspect-[5/4] w-full" />
      <div className="flex flex-1 flex-col gap-2.5 p-3">
        <div className="shimmer h-4 w-full rounded-lg" />
        <div className="shimmer h-4 w-2/3 rounded-lg" />
        <div className="shimmer mt-2 h-5 w-1/2 rounded-lg" />
        <div className="shimmer mt-1 h-4 w-1/3 rounded-lg" />
        <div className="shimmer mt-2 h-10 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 8,
  horizontal = false,
}: ProductGridSkeletonProps) {
  return (
    <div
      className={
        horizontal
          ? "flex snap-x gap-3 overflow-hidden pb-3 sm:gap-4"
          : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5"
      }
      aria-label="در حال بارگذاری محصولات"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={
            horizontal
              ? "w-[167px] shrink-0 sm:w-[210px] lg:w-[224px]"
              : "w-full"
          }
        >
          <SkeletonCard />
        </div>
      ))}
    </div>
  );
}
