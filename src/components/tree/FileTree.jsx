import { TreeRow } from './TreeRow';

export function buildNodes(files, tok) {
  const root = { name: '', path: '', dir: true, kids: {}, leaves: [] };
  files.forEach(f => {
    let n = root;
    const parts = f.path.split('/');
    parts.forEach((s, i) => {
      n.leaves.push(f.path);
      if (i === parts.length - 1) n.kids[s] = { name: s, path: f.path, dir: false, size: tok(f.text) };
      else n = n.kids[s] = n.kids[s] || { name: s, path: parts.slice(0, i + 1).join('/'), dir: true, kids: {}, leaves: [] };
    });
  });
  return root;
}

export function FileTree({ nodes, files, chosenCount, ctx }) {
  return (
    <section className="rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="font-semibold">
          Files <span className="font-mono text-sm font-normal text-mute">{chosenCount} of {files.length}</span>
        </h2>
        <div className="flex gap-3 text-sm text-mute">
          <button className="hover:text-ink" onClick={() => ctx.set(files.map(f => f.path), true)}>Select all</button>
          <button className="hover:text-ink" onClick={() => ctx.set(files.map(f => f.path), false)}>Clear</button>
        </div>
      </div>
      <div className="scroll max-h-[34rem] overflow-auto p-2">
        <TreeRow node={nodes} depth={0} ctx={ctx} />
      </div>
    </section>
  );
}