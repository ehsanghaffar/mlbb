// base app loading component
export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-8">
      {/* Animated background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[100px] animate-pulse" />
      </div>

      <div className="relative">
        {/* Outer ring */}
        <div className="h-20 w-20 rounded-full border-4 border-white/10" />

        {/* Spinning gradient ring */}
        <div className="absolute inset-0 h-20 w-20 animate-spin rounded-full border-4 border-transparent border-t-cyan-500 border-r-cyan-500/50" style={{ animationDuration: '1s' }} />

        {/* Inner glow */}
        <div className="absolute inset-2 rounded-full bg-linear-to-br from-cyan-500/20 to-purple-500/20 blur-sm" />

        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-8 w-8 rounded-full bg-linear-to-br from-cyan-500 to-cyan-600 shadow-lg shadow-cyan-500/30 flex items-center justify-center">
            <svg className="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zm0 13a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zm8-5a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 0118 10zM5 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 015 10zm11.536-5.536a.75.75 0 010 1.06l-1.06 1.061a.75.75 0 01-1.061-1.06l1.06-1.061a.75.75 0 011.061 0zm-12.011 12.01a.75.75 0 010 1.061l-1.06 1.06a.75.75 0 01-1.061-1.06l1.06-1.06a.75.75 0 011.061 0zm12.01 0a.75.75 0 01-1.06 1.061l-1.06-1.06a.75.75 0 111.06-1.061l1.06 1.06zm-12.01-12.01a.75.75 0 01-1.06 1.06L2.403 4.464a.75.75 0 011.06-1.06l1.061 1.06z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="text-center space-y-2">
        <p className="text-sm font-medium text-white">در حال بارگذاری...</p>
        <p className="text-xs text-muted-foreground">لطفاً صبر کنید</p>
      </div>
    </div>
  );
}
