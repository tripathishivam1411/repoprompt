import { DIRS, LOCKS, BIN } from '../constants/filters';
import { LANG } from '../constants/languages';

export const extOf = p => {
  const n = p.split('/').pop();
  const i = n.lastIndexOf('.');
  return i > 0 ? n.slice(i + 1).toLowerCase() : '';
};

export const excludedByDefault = p => {
  const parts = p.split('/');
  const name = parts[parts.length - 1];
  return parts.slice(0, -1).some(d => DIRS.has(d)) || LOCKS.has(name) || BIN.has(extOf(p)) || /\.min\.(js|css)$/.test(name);
};

export const isTest = p =>
  /(^|\/)(__tests__|tests?|spec|__mocks__)\//i.test(p) ||
  /\.(test|spec)\.[^/]+$/i.test(p) ||
  /(^|\/)test_[^/]+\.py$/.test(p) ||
  /_test\.(go|py|rb)$/.test(p);

export const langOf = p => LANG[extOf(p)] || (p.split('/').pop() === 'Dockerfile' ? 'dockerfile' : '');

export const tok = s => Math.ceil(s.length / 4);

export const fmt = n => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n));

export async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        await fn(items[k], k);
      }
    })
  );
}