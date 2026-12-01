import { useState } from 'react';
import { Btn } from '../common/Button';
import { TokenProgress } from './TokenProgress';
import { PromptPresets } from './PromptPresets';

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
  const [prefix, setPrefix] = useState('');

  const finalOutput = prefix ? `${prefix}\n\n${output}` : output;

  const tabCls = on =>
    'rounded-md px-3 py-1.5 text-xs font-semibold transition ' +
    (on ? 'bg-ink text-bg shadow-sm' : 'text-mute hover:text-ink');

  const handleCopy = () => {
    if (output) onCopy(finalOutput);
  };

  return (
    <section className="flex flex-col rounded-xl border border-line bg-panel shadow-sm">
      {/* Top Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        {/* Left: Format tabs & Presets */}
        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-lg border border-line bg-bg p-0.5" role="tablist">
            {[['xml', 'XML'], ['md', 'Markdown'], ['txt', 'Plain text']].map(([k, l]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={style === k}
                className={tabCls(style === k)}
                onClick={() => setStyle(k)}
              >
                {l}
              </button>
            ))}
          </div>
          <PromptPresets onSelectPreset={p => setPrefix(p)} />
        </div>

        {/* Right: Core Actions */}
        <div className="flex items-center gap-2">
          <Btn disabled={!output} onClick={() => setFull(!full)}>
            {full ? 'Short preview' : 'Full preview'}
          </Btn>
          <Btn disabled={!output} onClick={handleCopy}>
            {copied ? '✓ Copied' : 'Copy'}
          </Btn>
          <Btn primary disabled={!output} onClick={onDownload}>
            Download {ext}
          </Btn>
        </div>
      </div>

      {/* Preset Indicator Bar */}
      {prefix && (
        <div className="flex items-center justify-between border-b border-line bg-acc/5 px-4 py-2 text-xs">
          <div className="truncate text-ink">
            <span className="font-semibold text-acc">Attached Prompt: </span>
            {prefix}
          </div>
          <button
            type="button"
            onClick={() => setPrefix('')}
            className="ml-2 font-medium text-mute hover:text-ink"
          >
            Clear
          </button>
        </div>
      )}

      {/* Token Progress Counter */}
      <TokenProgress tokens={tokens} charLength={finalOutput.length} />

      {/* Code Text Area */}
      <pre className="scroll max-h-[34rem] min-h-[16rem] overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed text-ink">
        {finalOutput
          ? (full ? finalOutput : finalOutput.slice(0, 20000)) +
            (!full && finalOutput.length > 20000
              ? '\n\n… [Preview trimmed. Click "Full preview" or use Copy/Download for full prompt]'
              : '')
          : 'Select at least one file from the tree to build your LLM context.'}
      </pre>
    </section>
  );
}