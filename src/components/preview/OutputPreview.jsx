import { Btn } from '../common/button';
import { TokenProgress } from './TokenProgress';

export function OutputPreview({
  style,
  setStyle,
  full,
  setFull,
  copied,
  onCopy,
  onDownload,
  output,
  ext,
  tokens
}) {
  const tabCls = on =>
    'rounded-md px-3 py-1.5 text-sm font-semibold ' +
    (on ? 'bg-ink text-bg' : 'text-mute hover:text-ink');

  return (
    <section className="min-w-0 rounded-xl border border-line bg-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex gap-1" role="tablist" aria-label="Output format">
          {[['xml', 'XML'], ['md', 'Markdown'], ['txt', 'Plain text']].map(([k, l]) => (
            <button
              key={k}
              role="tab"
              aria-selected={style === k}
              className={tabCls(style === k)}
              onClick={() => setStyle(k)}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Btn disabled={!output} onClick={() => setFull(!full)}>
            {full ? 'Short preview' : 'Full preview'}
          </Btn>
          <Btn disabled={!output} onClick={onCopy}>
            {copied ? 'Copied' : 'Copy'}
          </Btn>
          <Btn primary disabled={!output} onClick={onDownload}>
            Download {ext}
          </Btn>
        </div>
      </div>

      <TokenProgress tokens={tokens} charLength={output.length} />

      <pre className="scroll max-h-[32rem] overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed">
        {output
          ? (full ? output : output.slice(0, 20000)) +
            (!full && output.length > 20000
              ? '\n\n… preview is shortened. Click “Full preview” or use Copy/Download for the full text.'
              : '')
          : 'Select at least one file to see the output.'}
      </pre>
    </section>
  );
}