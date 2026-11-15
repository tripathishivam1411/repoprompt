import { Btn } from '../common/button';

export function DropZone({ drag, onDragOver, onDragLeave, onDrop, busy, dirInputRef, zipInputRef, onDirPick, onZipPick }) {
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={
        'rounded-lg border-2 border-dashed p-8 text-center transition ' +
        (drag ? 'border-acc bg-bg' : 'border-line')
      }
    >
      <p className="font-medium">Drop a cloned folder or a .zip here</p>
      <p className="mt-1 text-sm text-mute">
        Works for private repositories. Files are read locally and never leave this browser.
      </p>
      <div className="mt-4 flex justify-center gap-2">
        <Btn disabled={!!busy} onClick={() => dirInputRef.current.click()}>
          Choose folder
        </Btn>
        <Btn disabled={!!busy} onClick={() => zipInputRef.current.click()}>
          Choose ZIP
        </Btn>
      </div>
      <input ref={dirInputRef} type="file" webkitdirectory="" directory="" multiple hidden onChange={onDirPick} />
      <input ref={zipInputRef} type="file" accept=".zip,application/zip" hidden onChange={onZipPick} />
    </div>
  );
}