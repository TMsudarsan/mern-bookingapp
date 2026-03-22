export default function LoadingSkeleton({ count = 3, type = 'card' }) {
  if (type === 'page') {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-10 w-64 bg-white/5 rounded-xl mb-4 animate-pulse" />
          <div className="h-4 w-96 bg-white/5 rounded-lg mb-12 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: count }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'full') {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-white/40 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="h-52 bg-white/5" />
      <div className="p-5 space-y-3">
        <div className="h-5 w-3/4 bg-white/5 rounded-lg" />
        <div className="h-4 w-1/2 bg-white/5 rounded-lg" />
        <div className="h-4 w-full bg-white/5 rounded-lg" />
        <div className="h-10 w-full bg-white/5 rounded-xl mt-4" />
      </div>
    </div>
  );
}
