// base app loading component
export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-60 space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-charcoal rounded-full animate-spin border-t-teal shadow-lg shadow-teal/20" />
        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent rounded-full animate-ping border-t-teal/30" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-sm font-medium text-teal animate-pulse">در حال بارگذاری...</p>
        <p className="text-xs text-silver/60">لطفاً صبر کنید </p>
      </div>
    </div>
  );
}
