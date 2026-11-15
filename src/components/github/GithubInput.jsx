import { Btn } from '../common/button';

export function GithubInput({ url, setUrl, token, setToken, busy, onFetch }) {
  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !busy && onFetch()}
          placeholder="https://github.com/owner/repo/tree/main/src"
          aria-label="GitHub repository URL"
          className="min-w-0 flex-1 rounded-md border border-line bg-bg px-3 py-2 font-mono text-sm placeholder:text-mute"
        />
        <Btn primary disabled={!!busy || !url.trim()} onClick={onFetch}>
          Fetch repository
        </Btn>
      </div>
      <details className="mt-3 text-sm text-mute">
        <summary className="cursor-pointer">Raise the rate limit with a token (optional)</summary>
        <input
          type="password"
          value={token}
          onChange={e => setToken(e.target.value)}
          placeholder="Personal access token, kept in memory only"
          aria-label="GitHub token"
          className="mt-2 w-full rounded-md border border-line bg-bg px-3 py-2 font-mono text-sm sm:w-96"
        />
        <p className="mt-1">
          Without a token GitHub allows 60 API requests per hour. Each fetch uses 1–3 of them; file contents come from raw.githubusercontent.com.
        </p>
      </details>
    </div>
  );
}