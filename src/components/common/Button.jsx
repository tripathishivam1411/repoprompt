export function Btn({ primary, className = '', ...p }) {
  return (
    <button
      {...p}
      className={
        'inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm font-semibold transition disabled:opacity-40 ' +
        (primary ? 'bg-acc text-accentink ' : 'border border-line bg-panel hover:border-acc ') +
        className
      }
      style={primary ? { color: 'var(--accink)' } : null}
    />
  );
}