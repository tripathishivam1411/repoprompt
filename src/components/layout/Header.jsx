import { ThemeToggle } from '../common/ThemeToggle';

export function Header() {
  return (
    <header className="mb-8 flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-acc font-mono text-lg font-bold text-accink shadow-sm">
            ⌘
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">RepoPrompt</h1>
          <span className="rounded-full border border-acc/30 bg-acc/10 px-2 py-0.5 text-[11px] font-semibold text-acc">
            v1.1 Client-Side
          </span>
        </div>
        <p className="mt-2 text-sm text-mute">
          Pack entire codebases into structured XML, Markdown, or Plain Text with realtime token estimation.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
      </div>
    </header>
  );
}