import { useRef, useEffect } from 'react';

export function Check({ state, onChange, disabled }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = state === 'some';
  }, [state]);

  return (
    <input
      ref={ref}
      type="checkbox"
      disabled={disabled}
      checked={state === 'all'}
      onChange={e => onChange(e.target.checked)}
      className="h-4 w-4 shrink-0 accent-[var(--acc)]"
    />
  );
}