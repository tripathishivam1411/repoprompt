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
  const [justCopiedTarget, setJustCopiedTarget] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const finalOutput = prefix ? `${prefix}\n\n${output}` : output;

  const tabCls = on =>
    'rounded-md px-3 py-1.5 text-xs font-semibold transition ' +
    (on ? 'bg-ink text-bg shadow-sm' : 'text-mute hover:text-ink');

  const handleCopy = () => {
    if (output) onCopy(finalOutput);
  };

  const copyAndOpen = (url, name) => {
    if (output) {
      // 1. Copy full prompt context to clipboard
      onCopy(finalOutput);
      setJustCopiedTarget(name);
      // 2. Automatically trigger file download
      onDownload();
      // 3. Show actionable banner instruction
      setToastMsg(`Copied! In ${name}, press Ctrl+V (or drag & drop the downloaded file).`);
      setTimeout(() => setToastMsg(''), 6000);
      // 4. Open model in new tab
      setTimeout(() => {
        window.open(url, '_blank', 'noopener,noreferrer');
        setJustCopiedTarget(null);
      }, 400);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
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

        {/* Right: Actions + Download + Model Launch Logos */}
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

          {/* Divider */}
          <div className="mx-0.5 h-5 w-[1px] bg-line" />

          {/* Model Launch Buttons */}
          <div className="flex items-center gap-1.5">
            {/* 1. ChatGPT */}
            <button
              type="button"
              disabled={!output}
              onClick={() => copyAndOpen('https://chatgpt.com', 'ChatGPT')}
              title={justCopiedTarget === 'ChatGPT' ? 'Copied! Opening ChatGPT...' : 'Copy prompt & Open ChatGPT'}
              className="group relative flex h-7 w-7 items-center justify-center overflow-hidden rounded bg-white shadow-sm ring-1 ring-black/10 transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <img
                src="https://cdn.oaistatic.com/_next/static/media/apple-touch-icon.82af6fe1.png"
                alt="ChatGPT"
                className="h-full w-full object-cover p-0.5"
              />
              {justCopiedTarget === 'ChatGPT' && (
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                </span>
              )}
            </button>

            {/* 2. Claude */}
            <button
              type="button"
              disabled={!output}
              onClick={() => copyAndOpen('https://claude.ai/new', 'Claude')}
              title={justCopiedTarget === 'Claude' ? 'Copied! Opening Claude...' : 'Copy prompt & Open Claude'}
              className="group relative flex h-7 w-7 items-center justify-center overflow-hidden rounded bg-[#cc5b36] shadow-sm transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <img
                src="https://claude.ai/favicon.ico"
                alt="Claude"
                className="h-full w-full object-contain p-0.5"
              />
              {justCopiedTarget === 'Claude' && (
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
                </span>
              )}
            </button>

            {/* 3. Google Gemini / AI Studio */}
            <button
              type="button"
              disabled={!output}
              onClick={() => copyAndOpen('https://aistudio.google.com/prompts/new_chat', 'AI Studio')}
              title={justCopiedTarget === 'AI Studio' ? 'Copied! Opening Google AI Studio...' : 'Copy prompt & Open Google AI Studio'}
              className="group relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-[#1c2128] shadow-sm ring-1 ring-white/10 transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <img
                src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg"
                alt="Google AI Studio"
                className="h-5 w-5 object-contain"
              />
              {justCopiedTarget === 'AI Studio' && (
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500"></span>
                </span>
              )}
            </button>
          </div>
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

      {/* Auto-Copy Toast / Instruction Bar */}
      {toastMsg && (
        <div className="flex items-center justify-between border-b border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-400">
          <div className="flex items-center gap-2">
            <span>📋</span>
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg('')}
            className="text-mute hover:text-ink"
          >
            ✕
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