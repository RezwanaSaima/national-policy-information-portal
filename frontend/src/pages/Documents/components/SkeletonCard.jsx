function ShimmerLine({ style }) {
  return (
    <div
      className="rounded-full animate-pulse"
      style={{ background: 'rgba(255,255,255,0.07)', ...style }}
    />
  )
}

function ShimmerBlock({ style }) {
  return (
    <div
      className="rounded-lg animate-pulse"
      style={{ background: 'rgba(255,255,255,0.05)', ...style }}
    />
  )
}

export function SkeletonCard() {
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border:     '1px solid rgba(255,255,255,0.06)',
      }}
      aria-hidden="true"
    >
      {/* Type band skeleton */}
      <div
        className="px-4 py-2.5 flex items-center gap-2"
        style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <ShimmerLine style={{ width: 14, height: 14, borderRadius: '50%' }} />
        <ShimmerLine style={{ width: 64, height: 9 }} />
      </div>

      <div className="px-5 py-4 space-y-3">
        {/* Ministry label */}
        <ShimmerLine style={{ width: 100, height: 9 }} />
        {/* Title */}
        <ShimmerLine style={{ width: '80%', height: 17 }} />
        <ShimmerLine style={{ width: '60%', height: 17 }} />
        {/* Section / italic line */}
        <ShimmerLine style={{ width: '45%', height: 12, marginTop: 4 }} />
        {/* Excerpt lines */}
        <div className="space-y-2 mt-1 pl-3 border-l" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
          <ShimmerLine style={{ width: '95%', height: 12 }} />
          <ShimmerLine style={{ width: '88%', height: 12 }} />
          <ShimmerLine style={{ width: '70%', height: 12 }} />
        </div>
        {/* Meta row */}
        <div className="flex items-center gap-4 mt-2">
          <ShimmerLine style={{ width: 80, height: 11 }} />
          <ShimmerLine style={{ width: 50, height: 11 }} />
          <ShimmerLine style={{ width: 70, height: 18, borderRadius: 99 }} />
        </div>
        {/* Action row */}
        <div className="flex justify-end mt-1">
          <ShimmerBlock style={{ width: 120, height: 34, borderRadius: 10 }} />
        </div>
      </div>
    </div>
  )
}
