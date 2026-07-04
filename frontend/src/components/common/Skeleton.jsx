// src/components/common/Skeleton.jsx
// ============================================================
// Skeleton loaders improve perceived performance — the user
// sees the shape of content before data arrives, instead of
// a blank screen or spinner. Much better UX.
// ============================================================

// Base pulse block
const SkeletonBlock = ({ className = "" }) => (
  <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`} />
);

// ── Restaurant card skeleton ──────────────────────────────────
export const RestaurantCardSkeleton = () => (
  <div className="card overflow-hidden">
    {/* Image */}
    <SkeletonBlock className="h-44 w-full rounded-none" />
    <div className="p-4 space-y-3">
      {/* Title + rating */}
      <div className="flex justify-between items-center">
        <SkeletonBlock className="h-5 w-2/3" />
        <SkeletonBlock className="h-6 w-10 rounded-lg" />
      </div>
      {/* Cuisine tags */}
      <div className="flex gap-2">
        <SkeletonBlock className="h-4 w-16 rounded-full" />
        <SkeletonBlock className="h-4 w-20 rounded-full" />
      </div>
      {/* Stats row */}
      <div className="flex gap-3 pt-2 border-t border-gray-100">
        <SkeletonBlock className="h-3 w-14" />
        <SkeletonBlock className="h-3 w-20" />
        <SkeletonBlock className="h-3 w-16" />
      </div>
    </div>
  </div>
);

// ── Restaurant grid skeleton (multiple cards) ─────────────────
export const RestaurantGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
    {Array.from({ length: count }).map((_, i) => (
      <RestaurantCardSkeleton key={i} />
    ))}
  </div>
);

// ── Menu item skeleton ────────────────────────────────────────
export const MenuItemSkeleton = () => (
  <div className="flex gap-4 py-5 border-b border-gray-100 last:border-0">
    <div className="flex-1 space-y-2">
      <div className="flex items-center gap-2">
        <SkeletonBlock className="w-4 h-4 rounded-sm" />
        <SkeletonBlock className="h-4 w-40" />
      </div>
      <SkeletonBlock className="h-4 w-20 ml-6" />
      <SkeletonBlock className="h-3 w-64 ml-6" />
    </div>
    <div className="flex flex-col items-center gap-2 flex-shrink-0">
      <SkeletonBlock className="w-24 h-20 rounded-xl" />
      <SkeletonBlock className="h-8 w-20 rounded-xl" />
    </div>
  </div>
);

// ── Menu category skeleton ────────────────────────────────────
export const MenuCategorySkeleton = ({ itemCount = 3 }) => (
  <div className="mb-2">
    <div className="py-3 border-b-2 border-gray-200">
      <SkeletonBlock className="h-5 w-32" />
    </div>
    <div className="bg-white px-4 rounded-b-xl">
      {Array.from({ length: itemCount }).map((_, i) => (
        <MenuItemSkeleton key={i} />
      ))}
    </div>
  </div>
);

// ── Order card skeleton ───────────────────────────────────────
export const OrderCardSkeleton = () => (
  <div className="bg-white rounded-2xl shadow-card p-4">
    <div className="flex items-start gap-4">
      <SkeletonBlock className="w-12 h-12 rounded-xl" />
      <div className="flex-1 space-y-2">
        <div className="flex justify-between">
          <SkeletonBlock className="h-4 w-36" />
          <SkeletonBlock className="h-5 w-20 rounded-full" />
        </div>
        <SkeletonBlock className="h-3 w-52" />
        <div className="flex justify-between pt-1">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-4 w-6" />
        </div>
      </div>
    </div>
  </div>
);

// ── Profile skeleton ──────────────────────────────────────────
export const ProfileSkeleton = () => (
  <div className="bg-white rounded-2xl shadow-card p-6 space-y-4">
    <div className="flex items-center gap-4">
      <SkeletonBlock className="w-16 h-16 rounded-full" />
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-40" />
        <SkeletonBlock className="h-4 w-52" />
      </div>
    </div>
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="flex justify-between py-2 border-b border-gray-100">
        <SkeletonBlock className="h-4 w-24" />
        <SkeletonBlock className="h-4 w-32" />
      </div>
    ))}
  </div>
);

// ── Stat card skeleton ────────────────────────────────────────
export const StatCardSkeleton = () => (
  <div className="bg-gray-50 rounded-2xl p-5 space-y-3">
    <SkeletonBlock className="w-10 h-10 rounded-xl" />
    <SkeletonBlock className="h-8 w-20" />
    <SkeletonBlock className="h-4 w-28" />
    <SkeletonBlock className="h-3 w-36" />
  </div>
);

export default SkeletonBlock;