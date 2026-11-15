import { langOf } from './formatters';

export function buildTreeText(paths) {
  const root = {};
  paths.forEach(p => p.split('/').reduce((n, s) => (n[s] = n[s] || {}), root));
  const lines = [];
  const walk = (n, pre) => {
    const ks = Object.keys(n).sort((a, b) => (Object.keys(n[b]).length > 0) - (Object.keys(n[a]).length > 0) || a.localeCompare(b));
    ks.forEach((k, i) => {
      const last = i === ks.length - 1;
      lines.push(pre + (last ? '└── ' : '├── ') + k + (Object.keys(n[k]).length ? '/' : ''));
      walk(n[k], pre + (last ? '    ' : '│   '));
    });
  };
  walk(root, '');
  return lines.join('\n');
}

export function buildOutput(style, name, files) {
  const tree = buildTreeText(files.map(f => f.path));
  const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  if (style === 'xml') {
    return (
      '<repository name="' + esc(name) + '">\n<directory_structure>\n' + tree + '\n</directory_structure>\n\n<files>\n' +
      files.map(f => '<file path="' + esc(f.path) + '">\n' + f.text.replace(/\n$/, '') + '\n</file>').join('\n\n') +
      '\n</files>\n</repository>\n'
    );
  }
  if (style === 'txt') {
    const bar = '='.repeat(60);
    return (
      'REPOSITORY: ' + name + '\n\nDIRECTORY STRUCTURE\n' + bar + '\n' + tree + '\n\n' +
      files.map(f => bar + '\nFILE: ' + f.path + '\n' + bar + '\n' + f.text.replace(/\n$/, '')).join('\n\n') + '\n'
    );
  }
  return (
    '# ' + name + '\n\n## Directory structure\n\n```\n' + tree + '\n```\n\n## Files\n\n' +
    files.map(f => {
      let fence = '```';
      while (f.text.includes(fence)) fence += '`';
      return '### ' + f.path + '\n\n' + fence + langOf(f.path) + '\n' + f.text.replace(/\n$/, '') + '\n' + fence;
    }).join('\n\n') + '\n'
  );
}