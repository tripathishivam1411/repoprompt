import { DIRS } from '../constants/filters';

export async function walkEntry(entry, path, out, defaults) {
  if (entry.isFile) {
    const file = await new Promise((res, rej) => entry.file(res, rej));
    out.push({ file, path: path + entry.name });
    return;
  }
  if (defaults && DIRS.has(entry.name)) return;
  const reader = entry.createReader();
  let all = [];
  for (;;) {
    const b = await new Promise((res, rej) => reader.readEntries(res, rej));
    if (!b.length) break;
    all = all.concat(b);
  }
  for (const e of all) await walkEntry(e, path + entry.name + '/', out, defaults);
}

export function stripRoot(items) {
  const first = items[0] && items[0].path.split('/')[0];
  if (first && items.every(i => i.path.split('/').length > 1 && i.path.split('/')[0] === first)) {
    return {
      root: first,
      items: items.map(i => ({ ...i, path: i.path.split('/').slice(1).join('/') }))
    };
  }
  return { root: '', items };
}