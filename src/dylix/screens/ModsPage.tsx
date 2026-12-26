import { useCallback, useEffect, useRef, useState } from 'react';

import Icon from '../Icons';
import { ART } from '../config';
import { EXAMPLE_MODS, MOD_CATEGORIES } from '../data';
import { db, formatBytes } from '../storage';
import { useStore, useWords } from '../store';
import type { ModCategory, StoredMod } from '../types';
import { Button, Choice, Sheet, Status, Toggle } from '../ui';

export default function ModsPage(): React.JSX.Element {
  const { log, toast } = useStore();
  const words = useWords();
  const [mods, setMods] = useState<StoredMod[]>([]);
  const [category, setCategory] = useState<ModCategory | 'All'>('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  const load = useCallback(() => db.getMods().then((list) => setMods(list.sort((a, b) => b.addedAt - a.addedAt))).catch(() => undefined), []);
  useEffect(() => { void load(); }, [load]);

  const add = async (file: File) => {
    setSaving(true);
    try {
      await db.putMod({ id: `mod${Date.now()}`, name: file.name, size: file.size, addedAt: Date.now(), category: category === 'All' ? 'Other' : category, enabled: false, blob: file });
      await load();
      log(`Mod file saved: ${file.name}`);
      toast('Saved in Dylix.');
    } catch {
      toast('The file was not saved. There may not be enough free space.');
    }
    setSaving(false);
  };
  const update = async (mod: StoredMod, part: Partial<StoredMod>) => {
    try { await db.putMod({ ...mod, ...part }); await load(); } catch { toast('The change was not saved.'); }
  };
  const remove = async (mod: StoredMod) => {
    try { await db.deleteMod(mod.id); setOpenId(null); await load(); log(`Mod file removed: ${mod.name}`); } catch { toast('The file was not removed.'); }
  };

  const mine = mods.filter((m) => category === 'All' || m.category === category);
  const examples = EXAMPLE_MODS.filter((m) => category === 'All' || m.category === category);
  const openMod = mods.find((m) => m.id === openId);
  const openExample = EXAMPLE_MODS.find((m) => m.id === openId);

  return (
    <div className="dx-page">
      <header className="dx-head">
        <h1>{words.mods}</h1>
        <Button kind="main" disabled={saving} onClick={() => picker.current?.click()}>{saving ? 'Saving' : 'Add mod file'}</Button>
        <input ref={picker} id="mod-file" type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void add(f); }} />
      </header>
      <div className="dx-chips" role="group" aria-label="Categories">
        {(['All', ...MOD_CATEGORIES] as const).map((c) => <button type="button" key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c !== 'All' && <Icon name={c} size={17} />}{c}</button>)}
      </div>
      <h2>Your files</h2>
      {mine.length === 0 ? (
        <div className="dx-empty"><p>No mod files here yet. Add one from the Files app and Dylix keeps it on this device. Only add mods you have permission to use.</p></div>
      ) : (
        <div className="dx-list">
          {mine.map((m) => (
            <div className="dx-item" key={m.id}>
              <button type="button" className="dx-item-open" onClick={() => setOpenId(m.id)}><Icon name={m.category} /><span><strong>{m.name}</strong><small>{m.category}, {formatBytes(m.size)}</small></span></button>
              <Status tone="wait">Saved, not installed</Status>
              <Toggle label={`Use ${m.name}`} on={m.enabled} onChange={(enabled) => update(m, { enabled })} />
            </div>
          ))}
          <p className="dx-note">The switch marks which mods you want to use. Nothing is installed until Dylix has a game engine.</p>
        </div>
      )}
      <h2>Examples</h2>
      {examples.length === 0 ? <div className="dx-empty"><p>No example in this category.</p></div> : (
        <div className="dx-grid">
          {examples.map((m) => (
            <article className="dx-card" key={m.id}>
              <button type="button" className="dx-card-open" onClick={() => setOpenId(m.id)}>
                <span className="dx-thumb" style={{ backgroundImage: `url(${ART[m.art]})`, backgroundPosition: m.position, backgroundSize: `${m.zoom}% auto` }} />
                <strong>{m.name}</strong><span>{m.category}</span><Status tone="idle">Example, no download</Status>
              </button>
            </article>
          ))}
        </div>
      )}
      {openExample && (
        <Sheet title={openExample.name} onClose={() => setOpenId(null)}>
          <span className="dx-thumb dx-thumb-big" style={{ backgroundImage: `url(${ART[openExample.art]})`, backgroundPosition: openExample.position, backgroundSize: `${openExample.zoom}% auto` }} />
          <p>{openExample.description}</p>
          <dl className="dx-facts">
            <div><dt>Category</dt><dd>{openExample.category}</dd></div><div><dt>Version</dt><dd>{openExample.version} (example)</dd></div>
            <div><dt>Download</dt><dd>Not available</dd></div><div><dt>Installed</dt><dd>No</dd></div><div><dt>Works with</dt><dd>Waiting for the iPhone game engine</dd></div>
          </dl>
        </Sheet>
      )}
      {openMod && (
        <Sheet title={openMod.name} onClose={() => setOpenId(null)}>
          <Choice label="Category" value={openMod.category} options={MOD_CATEGORIES.map((c) => [c, c])} onChange={(c) => update(openMod, { category: c })} />
          <dl className="dx-facts">
            <div><dt>Size</dt><dd>{formatBytes(openMod.size)}</dd></div><div><dt>Download</dt><dd>Saved on this device</dd></div><div><dt>Installed</dt><dd>No, the game engine is not configured</dd></div>
            <div><dt>Version</dt><dd>Unknown</dd></div><div><dt>Works with</dt><dd>Not checked</dd></div><div><dt>Added</dt><dd>{new Date(openMod.addedAt).toLocaleDateString()}</dd></div>
          </dl>
          <div className="dx-actions"><Button kind="danger" onClick={() => remove(openMod)}>Remove file</Button></div>
        </Sheet>
      )}
    </div>
  );
}
