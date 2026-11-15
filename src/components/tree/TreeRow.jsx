import { Check } from '../common/Checkbox';
import { fmt } from '../../utils/formatters';

export function TreeRow({ node, depth, ctx }) {
  if (!node.dir) {
    const dis = ctx.testOff(node.path);
    const on = ctx.included(node.path);
    return (
      <label
        className={'flex items-center gap-2 py-1 pr-2 text-sm hover:bg-bg rounded ' + (dis ? 'opacity-45' : '')}
        style={{ paddingLeft: depth * 16 + 24 }}
      >
        <Check state={on ? 'all' : 'none'} disabled={dis} onChange={v => ctx.set([node.path], v)} />
        <span className="truncate font-mono text-[13px]">{node.name}</span>
        {dis && <span className="text-xs text-mute">test</span>}
        <span className="ml-auto pl-2 font-mono text-xs text-mute">{fmt(node.size)}</span>
      </label>
    );
  }

  const elig = node.leaves.filter(p => !ctx.testOff(p));
  const inc = elig.filter(ctx.included);
  const state = !elig.length || !inc.length ? 'none' : inc.length === elig.length ? 'all' : 'some';
  const open = !ctx.closed.has(node.path);
  const kids = Object.values(node.kids).sort((a, b) => b.dir - a.dir || a.name.localeCompare(b.name));

  return (
    <div>
      {node.path && (
        <div className="flex items-center gap-2 py-1 pr-2 text-sm hover:bg-bg rounded" style={{ paddingLeft: depth * 16 }}>
          <button onClick={() => ctx.fold(node.path)} aria-label={open ? 'Collapse folder' : 'Expand folder'} className="w-4 text-mute">
            {open ? '▾' : '▸'}
          </button>
          <Check state={state} onChange={v => ctx.set(elig, v)} />
          <span className="truncate font-mono text-[13px] font-medium">{node.name}/</span>
          <span className="ml-auto pl-2 font-mono text-xs text-mute">{fmt(inc.reduce((s, p) => s + ctx.size[p], 0))}</span>
        </div>
      )}
      {open &&
        kids.map(k => (
          <TreeRow key={k.path} node={k} depth={node.path ? depth + 1 : depth} ctx={ctx} />
        ))}
    </div>
  );
}