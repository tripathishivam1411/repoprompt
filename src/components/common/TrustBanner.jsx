export function TrustBanner() {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-panel/70 px-4 py-2.5 text-xs text-mute backdrop-blur-sm shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
        </span>
        <span className="font-semibold text-ink">Zero Data Stored:</span>
        <span>
          We do not store your code, tokens, or repositories. Everything runs 100% in your browser memory.
        </span>
      </div>
      <div className="flex items-center gap-2 font-mono text-[11px] text-mute/80">
        <span className="rounded bg-bg px-2 py-0.5 border border-line">No Server Storage</span>
      </div>
    </div>
  );
}