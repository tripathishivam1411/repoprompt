export class GhError extends Error {}

export function parseRepo(input) {
  const m = input
    .trim()
    .replace(/\.git(?=\/|$)/, '')
    .match(/^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([\w.-]+)\/([\w.-]+)(?:\/tree\/(.+?))?\/?$/);
  if (!m) return null;
  return { owner: m[1], repo: m[2], rest: m[3] ? m[3].split('/') : [] };
}

export async function ghApi(path, token, onRate) {
  const r = await fetch('https://api.github.com' + path, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    }
  });
  const left = r.headers.get('x-ratelimit-remaining');
  const lim = r.headers.get('x-ratelimit-limit');
  if (left !== null && onRate) onRate({ left, lim });
  if ((r.status === 403 || r.status === 429) && left === '0') {
    const reset = new Date(Number(r.headers.get('x-ratelimit-reset')) * 1000);
    throw new GhError(
      'GitHub’s rate limit is used up (60 requests/hour without a token). It resets at ' +
        reset.toLocaleTimeString() +
        '. Add a personal access token below, or upload a ZIP instead.'
    );
  }
  if (r.status === 404) return null;
  if (!r.ok) {
    throw new GhError(
      'GitHub returned ' + r.status + '. ' + (r.status === 403 ? 'Access was refused.' : 'Try again shortly.')
    );
  }
  return r.json();
}