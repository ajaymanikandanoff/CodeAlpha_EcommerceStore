export function PageLoader({ label = 'Curating your experience' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <div className="relative mx-auto mb-6 h-16 w-16">
          <div className="absolute inset-0 rounded-full border border-champagne-300/30" />
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-champagne-500" />
          <span className="absolute inset-0 grid place-items-center font-display text-lg text-champagne-500">A</span>
        </div>
        <p className="eyebrow">{label}</p>
      </div>
    </div>
  )
}
