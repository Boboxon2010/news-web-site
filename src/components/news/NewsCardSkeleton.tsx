interface NewsCardSkeletonProps {
  count?: number;
  variant?: 'home' | 'news';
  showFilterPlaceholder?: boolean;
}

export default function NewsCardSkeleton({
  count = 6,
  variant = 'home',
  showFilterPlaceholder = false,
}: NewsCardSkeletonProps) {
  const isNewsPage = variant === 'news';

  return (
    <div className="space-y-6" role="status" aria-live="polite" aria-label="Yangiliklar yuklanmoqda...">
      <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500 dark:border-slate-700 dark:border-t-amber-400"
        />
        <span>Yangiliklar yuklanmoqda...</span>
      </div>

      {showFilterPlaceholder && (
        <div
          aria-hidden="true"
          className="flex h-12 w-full animate-pulse items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="h-4 w-44 max-w-[65%] rounded-md bg-slate-200/75 dark:bg-slate-800" />
          <div className="h-8 w-8 rounded-lg bg-slate-200/75 dark:bg-slate-800" />
        </div>
      )}

      <div
        aria-hidden="true"
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${isNewsPage ? 'gap-6 sm:gap-8' : 'gap-6'}`}
      >
        {Array.from({ length: count }, (_, index) =>
          isNewsPage ? (
            <div
              key={index}
              className="flex animate-pulse flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900"
              style={{ animationDelay: `${(index % 3) * 120}ms` }}
            >
              <div>
                <div className="relative h-48 w-full bg-slate-200/70 dark:bg-slate-800">
                  <div className="absolute left-4 top-4 h-6 w-20 rounded-full bg-white/80 dark:bg-slate-700" />
                </div>
                <div className="space-y-3 p-5 sm:p-6">
                  <div className="h-3 w-24 rounded bg-slate-200/80 dark:bg-slate-800" />
                  <div className="space-y-2">
                    <div className="h-4 w-full rounded bg-slate-200/80 dark:bg-slate-800" />
                    <div className="h-4 w-4/5 rounded bg-slate-200/80 dark:bg-slate-800" />
                  </div>
                  <div className="space-y-2 pt-1">
                    <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                    <div className="h-3 w-11/12 rounded bg-slate-100 dark:bg-slate-800/70" />
                    <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800/70" />
                  </div>
                </div>
              </div>
              <div className="p-5 pt-0 sm:p-6 sm:pt-0">
                <div className="h-4 w-44 rounded bg-slate-200/80 dark:bg-slate-800" />
              </div>
            </div>
          ) : (
            <div
              key={index}
              className="flex animate-pulse flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              style={{ animationDelay: `${(index % 3) * 120}ms` }}
            >
              <div>
                <div className="mb-4 h-48 w-full rounded-xl bg-slate-200/70 dark:bg-slate-800" />
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="h-5 w-20 rounded-md bg-slate-200/80 dark:bg-slate-800" />
                  <div className="h-3.5 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
                <div className="mb-3 space-y-2">
                  <div className="h-4 w-full rounded bg-slate-200/80 dark:bg-slate-800" />
                  <div className="h-4 w-3/4 rounded bg-slate-200/80 dark:bg-slate-800" />
                </div>
                <div className="mb-4 space-y-2">
                  <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                  <div className="h-3 w-5/6 rounded bg-slate-100 dark:bg-slate-800/70" />
                  <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
              </div>
              <div className="h-8 w-full rounded-xl bg-slate-100 dark:bg-slate-800/80" />
            </div>
          ),
        )}
      </div>
    </div>
  );
}
