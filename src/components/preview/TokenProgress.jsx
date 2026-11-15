import { WINDOWS } from '../../constants/filters';
import { fmt } from '../../utils/formatters';

export function TokenProgress({ tokens, charLength }) {
  return (
    <div className="border-b border-line px-4 py-3">
      <p className="text-2xl font-bold">
        {fmt(tokens)} <span className="text-sm font-normal text-mute">estimated tokens · {fmt(charLength)} characters</span>
      </p>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {WINDOWS.map(([l, n]) => {
          const pct = (tokens / n) * 100;
          const fits = pct <= 100;
          const tight = pct > 80;
          return (
            <div key={l}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium">{l} window</span>
                <span className={fits ? (tight ? 'text-amber-500' : 'text-mute') : 'text-red-500'}>
                  {fits ? Math.round(pct) + '% used' : 'too large'}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-bg">
                <div
                  className={'h-full ' + (!fits ? 'bg-red-500' : tight ? 'bg-amber-500' : 'bg-acc')}
                  style={{ width: Math.min(pct, 100) + '%' }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-mute">Estimate uses about 4 characters per token; real tokenizers vary by model and language.</p>
    </div>
  );
}