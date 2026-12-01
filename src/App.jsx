import { useState, useMemo, useRef } from 'react';
import JSZip from 'jszip';
import { ThemeToggle } from './components/common/ThemeToggle';
import { BIN } from './constants/filters';
import { tok, extOf, excludedByDefault, pool, isTest } from './utils/formatters';
import { parseRepo, ghApi, GhError } from './utils/github';
import { buildOutput } from './utils/outputBuilders';
import { walkEntry, stripRoot } from './utils/localFiles';
import { TrustBanner } from './components/common/TrustBanner';
import { FileTree, buildNodes } from './components/tree/FileTree';
import { GithubInput } from './components/github/GithubInput';
import { DropZone } from './components/local/DropZone';
import { OutputPreview } from './components/preview/OutputPreview';
import { FeedbackModal } from './components/common/FeedbackModal';

export default function App() {
  const [mode, setMode] = useState('github');
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [defaults, setDefaults] = useState(true);
  const [skipTests, setSkipTests] = useState(true);
  const [files, setFiles] = useState([]);
  const [name, setName] = useState('repository');
  const [off, setOff] = useState(new Set());
  const [closed, setClosed] = useState(new Set());
  const [style, setStyle] = useState('xml');
  const [maxKb, setMaxKb] = useState(1000);
  const [full, setFull] = useState(false);
  const MAXB = maxKb * 1024;
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState([]);
  const [rate, setRate] = useState(null);
  const [copied, setCopied] = useState(false);
  const [drag, setDrag] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const dirInput = useRef(null);
  const zipInput = useRef(null);

  const reset = () => {
    setError('');
    setNotes([]);
  };
  const handleBack = () => {
  setFiles([]);
  setNotes([]);
  setError('');
  setOff(new Set());
  setClosed(new Set());
};

  const finish = (list, nm, skipped, extra = []) => {
    list.sort((a, b) => a.path.localeCompare(b.path));
    setFiles(list);
    setName(nm);
    setOff(new Set());
    setClosed(new Set());
    setNotes([
      ...(skipped ? [skipped + ' file(s) skipped (binary, empty or over ' + maxKb + ' KB).'] : []),
      ...extra
    ]);
    setBusy(null);
    if (!list.length) {
      setError('No readable text files were found with the current filters. Try turning off default exclusions.');
    }
  };

  const fail = e => {
    setBusy(null);
    setError(
      e instanceof GhError
        ? e.message
        : e && e.message === 'Failed to fetch'
        ? 'The request failed. Check your connection, and that this page is allowed to reach api.github.com.'
        : 'Something went wrong: ' + ((e && e.message) || e)
    );
  };

  async function loadGithub() {
    reset();
    const p = parseRepo(url);
    if (!p) {
      return setError('That doesn’t look like a GitHub repository. Use https://github.com/owner/repo, or add /tree/branch/path.');
    }
    setFiles([]);
    setBusy({ label: 'Reading repository tree…', pct: 3 });

    try {
      let branch,
        sub = '',
        tree = null;
      if (!p.rest.length) {
        const info = await ghApi('/repos/' + p.owner + '/' + p.repo, token, setRate);
        if (!info) throw new GhError('Repository not found. If it’s private, upload a ZIP or a local folder instead.');
        branch = info.default_branch;
        tree = await ghApi(
          '/repos/' + p.owner + '/' + p.repo + '/git/trees/' + encodeURIComponent(branch) + '?recursive=1',
          token,
          setRate
        );
      } else {
        for (let i = 1; i <= p.rest.length && !tree; i++) {
          branch = p.rest.slice(0, i).join('/');
          sub = p.rest.slice(i).join('/');
          tree = await ghApi(
            '/repos/' + p.owner + '/' + p.repo + '/git/trees/' + encodeURIComponent(branch) + '?recursive=1',
            token,
            setRate
          );
        }
        if (!tree) throw new GhError('Couldn’t find that branch. Check the URL, or whether the repository is private.');
      }

      const extra = tree.truncated
        ? ['GitHub truncated this tree because the repository is very large. Point to a subdirectory for full coverage.']
        : [];

      let blobs = tree.tree.filter(t => t.type === 'blob' && (!sub || t.path.startsWith(sub + '/')));
      let skipped = 0;
      blobs = blobs.filter(t => {
        const rel = sub ? t.path.slice(sub.length + 1) : t.path;
        const bad =
          (defaults ? excludedByDefault(rel) : BIN.has(extOf(rel))) || (t.size || 0) > MAXB || t.size === 0;
        if (bad && (t.size > MAXB || (!defaults && BIN.has(extOf(rel))))) skipped++;
        return !bad;
      });

      const out = [];
      let done = 0;
      await pool(blobs, 8, async t => {
        const rel = sub ? t.path.slice(sub.length + 1) : t.path;
        const r = await fetch(
          'https://raw.githubusercontent.com/' +
            p.owner +
            '/' +
            p.repo +
            '/' +
            branch.split('/').map(encodeURIComponent).join('/') +
            '/' +
            t.path.split('/').map(encodeURIComponent).join('/')
        );
        if (r.ok) {
          const text = await r.text();
          if (text.includes('\u0000')) skipped++;
          else out.push({ path: rel, text });
        } else skipped++;
        done++;
        setBusy({ label: 'Downloading files… ' + done + ' / ' + blobs.length, pct: 8 + (done / blobs.length) * 92 });
      });

      finish(out, p.repo + (sub ? '/' + sub : ''), skipped, extra);
    } catch (e) {
      fail(e);
    }
  }

  async function loadLocal(items, nm) {
    reset();
    setFiles([]);
    try {
      const { root, items: its } = stripRoot(items);
      let skipped = 0;
      const keep = its.filter(i => {
        const bad = defaults ? excludedByDefault(i.path) : BIN.has(extOf(i.path));
        const big = i.file.size > MAXB || i.file.size === 0;
        if (!bad && big) skipped++;
        return !bad && !big;
      });
      const out = [];
      let done = 0;
      setBusy({ label: 'Reading files…', pct: 2 });
      await pool(keep, 8, async i => {
        const text = await i.file.text();
        if (text.includes('\u0000')) skipped++;
        else out.push({ path: i.path, text });
        done++;
        setBusy({ label: 'Reading files… ' + done + ' / ' + keep.length, pct: (done / keep.length) * 100 });
      });
      finish(out, root || nm, skipped);
    } catch (e) {
      fail(e);
    }
  }

  async function loadZip(file) {
    reset();
    setFiles([]);
    setBusy({ label: 'Unpacking ' + file.name + '…', pct: 2 });
    try {
      const zip = await JSZip.loadAsync(file);
      const entries = Object.values(zip.files).filter(
        f => !f.dir && !(defaults ? excludedByDefault(f.name) : BIN.has(extOf(f.name)))
      );
      const stripped = stripRoot(entries.map(e => ({ path: e.name, e })));
      let skipped = 0,
        done = 0;
      const out = [];
      await pool(stripped.items, 6, async i => {
        const text = await i.e.async('string');
        if (!text || text.includes('\u0000') || text.length > MAXB) skipped++;
        else out.push({ path: i.path, text });
        done++;
        setBusy({ label: 'Unpacking… ' + done + ' / ' + stripped.items.length, pct: (done / stripped.items.length) * 100 });
      });
      finish(out, stripped.root || file.name.replace(/\.zip$/i, ''), skipped);
    } catch (e) {
      fail(new Error('That ZIP couldn’t be opened: ' + e.message));
    }
  }

  const onDrop = async e => {
    e.preventDefault();
    setDrag(false);
    const dt = e.dataTransfer;
    const zip = [...dt.files].find(f => /\.zip$/i.test(f.name));
    if (zip) return loadZip(zip);
    const ents = [...dt.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
    if (!ents.length) return setError('Drop a folder or a .zip archive.');
    setBusy({ label: 'Scanning folder…', pct: 2 });
    const out = [];
    for (const en of ents) await walkEntry(en, '', out, defaults);
    loadLocal(out, ents[0].name);
  };

  const onDirPick = e => {
    const fl = [...e.target.files];
    if (fl.length) loadLocal(fl.map(f => ({ file: f, path: f.webkitRelativePath || f.name })), 'folder');
    e.target.value = '';
  };

  const onZipPick = e => {
    const f = e.target.files[0];
    if (f) loadZip(f);
    e.target.value = '';
  };

  const ctx = useMemo(() => {
    const size = {};
    files.forEach(f => (size[f.path] = tok(f.text)));
    const testOff = p => skipTests && isTest(p);
    const included = p => !off.has(p) && !testOff(p);
    return {
      size,
      testOff,
      included,
      closed,
      set: (paths, on) =>
        setOff(prev => {
          const n = new Set(prev);
          paths.forEach(p => (on ? n.delete(p) : n.add(p)));
          return n;
        }),
      fold: p =>
        setClosed(prev => {
          const n = new Set(prev);
          n.has(p) ? n.delete(p) : n.add(p);
          return n;
        })
    };
  }, [files, off, skipTests, closed]);

  const nodes = useMemo(() => buildNodes(files, tok), [files]);
  const chosen = useMemo(() => files.filter(f => ctx.included(f.path)), [files, ctx]);
  const output = useMemo(() => (chosen.length ? buildOutput(style, name, chosen) : ''), [chosen, style, name]);
  const tokens = tok(output);
  const ext = { md: '.md', xml: '.xml', txt: '.txt' }[style];

  async function copy(textToCopy) {
    const content = typeof textToCopy === 'string' ? textToCopy : output;
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const t = document.createElement('textarea');
      t.value = content;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([output], { type: 'text/plain;charset=utf-8' }));
    a.download = name.replace(/[^\w.-]+/g, '-') + '-prompt' + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const tabCls = on =>
    'rounded-md px-3 py-1.5 text-sm font-semibold ' + (on ? 'bg-ink text-bg' : 'text-mute hover:text-ink');

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">RepoPrompt</h1>
          <p className="mt-2 max-w-xl text-mute">
            Turn any repository into structured XML, Markdown, or Plain Text prompts for LLMs. Everything runs in your browser.
          </p>
        </div>
        <div className="flex items-center self-end sm:self-auto">
          <ThemeToggle />
        </div>
      </header>

      <TrustBanner />

      <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
        <div className="mb-4 flex gap-1" role="tablist">
          <button role="tab" aria-selected={mode === 'github'} className={tabCls(mode === 'github')} onClick={() => setMode('github')}>
            GitHub URL
          </button>
          <button role="tab" aria-selected={mode === 'local'} className={tabCls(mode === 'local')} onClick={() => setMode('local')}>
            Folder or ZIP
          </button>
        </div>

        {mode === 'github' ? (
          <GithubInput
            url={url}
            setUrl={setUrl}
            token={token}
            setToken={setToken}
            busy={busy}
            onFetch={loadGithub}
          />
        ) : (
          <DropZone
            drag={drag}
            onDragOver={e => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            busy={busy}
            dirInputRef={dirInput}
            zipInputRef={zipInput}
            onDirPick={onDirPick}
            onZipPick={onZipPick}
          />
        )}

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="accent-[var(--acc)]"
              checked={defaults}
              onChange={e => setDefaults(e.target.checked)}
            />
            Skip dependencies, build output, lock files and binaries <span className="text-mute">(applies on next load)</span>
          </label>
          <label className="flex items-center gap-2">
            Max file size
            <select
              value={maxKb}
              onChange={e => setMaxKb(Number(e.target.value))}
              className="rounded border border-line bg-bg px-2 py-1"
            >
              {[100, 300, 1000, 5000].map(k => (
                <option key={k} value={k}>
                  {k >= 1000 ? k / 1000 + ' MB' : k + ' KB'}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="accent-[var(--acc)]"
              checked={skipTests}
              onChange={e => setSkipTests(e.target.checked)}
            />
            Skip test files
          </label>
        </div>
      </section>

      {busy && (
        <div className="mt-4 rounded-xl border border-line bg-panel p-4" role="status">
          <div className="mb-2 flex justify-between text-sm">
            <span>{busy.label}</span>
            <span className="font-mono text-mute">{Math.round(busy.pct)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-bg">
            <div className="h-full bg-acc transition-all" style={{ width: busy.pct + '%' }} />
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="mt-4 rounded-xl border border-red-500/50 bg-red-500/10 p-4 text-sm">
          {error}
        </div>
      )}

      {rate && mode === 'github' && (
        <p className="mt-2 text-xs text-mute">
          GitHub API requests left this hour: {rate.left} of {rate.lim}
        </p>
      )}

      {notes.map((n, i) => (
        <p key={i} className="mt-2 text-sm text-mute">
          {n}
        </p>
      ))}
      {/* Back Navigation Bar when files are loaded */}
      {files.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-xl border border-line bg-panel px-4 py-2.5 shadow-sm">
          <button
            type="button"
            onClick={handleBack}
            className="group inline-flex items-center gap-2 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-acc hover:text-acc"
          >
            <span className="transition-transform duration-150 group-hover:-translate-x-0.5">←</span>
            <span>Back to source</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-mute">
            <span>Loaded:</span>
            <span className="font-mono font-medium text-ink">{name}</span>
          </div>
        </div>
      )}

      {/* Split Grid */}
      {files.length > 0 && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <FileTree chosenCount={chosen.length} ctx={ctx} files={files} nodes={nodes} />
          <OutputPreview
            style={style}
            setStyle={setStyle}
            full={full}
            setFull={setFull}
            copied={copied}
            onCopy={copy}
            onDownload={download}
            output={output}
            ext={ext}
            tokens={tokens}
          />
        </div>
      )}

      

      {/* Semantic Footer with Formal Copyright */}
      <footer className="mt-14 border-t border-line pt-6 pb-10 text-xs text-mute">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1">
            <span>© {new Date().getFullYear()}</span>
            <span className="font-semibold text-ink">RepoPrompt</span>.
            <span>All rights reserved.</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-mute/80">
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="text-acc hover:underline font-sans text-xs"
            >
              Suggest changes / Report
            </button>
            <span>•</span>
            <span>Zero-Data Retention</span>
            <span>•</span>
            <span>Built for ChatGPT, Claude &amp; Gemini</span>
          </div>
        </div>
      </footer>
      <FeedbackModal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  );
}