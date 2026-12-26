import { useState } from 'react';

import Icon from '../Icons';
import { ART } from '../config';
import { DEMO_SERVERS } from '../data';
import { checkServer, cleanAddress } from '../network';
import { readJson, writeJson } from '../storage';
import { useStore, useWords } from '../store';
import type { ServerCheck, ServerEntry } from '../types';
import { Button, Sheet, Status } from '../ui';

const FILTERS = ['All', 'Featured', 'Roleplay', 'Racing', 'Freeroam', 'Favorites', 'My servers'] as const;

export default function ServersPage(): React.JSX.Element {
  const { settings, change, log, toast } = useStore();
  const words = useWords();
  const [mine, setMine] = useState(() => readJson<ServerEntry[]>('dylix.servers', []));
  const [favorites, setFavorites] = useState(() => readJson<string[]>('dylix.favorites', []));
  const [checks, setChecks] = useState<Record<string, ServerCheck>>({});
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [problem, setProblem] = useState('');

  const all = [...mine, ...DEMO_SERVERS];
  const text = query.trim().toLowerCase();
  const shown = all.filter((s) =>
    (filter === 'All' || (filter === 'Featured' && s.featured) || (filter === 'Favorites' && favorites.includes(s.id)) || (filter === 'My servers' && !s.demo) || s.tags.includes(filter)) &&
    (!text || `${s.name} ${s.description} ${s.tags.join(' ')}`.toLowerCase().includes(text)));
  const open = all.find((s) => s.id === openId);

  const saveMine = (next: ServerEntry[]) => { setMine(next); writeJson('dylix.servers', next); };
  const favorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(next);
    writeJson('dylix.favorites', next);
  };
  const check = async (s: ServerEntry) => {
    if (!s.address) return;
    setChecks((old) => ({ ...old, [s.id]: { state: 'checking' } }));
    const result = await checkServer(s.address, settings.timeoutSeconds);
    setChecks((old) => ({ ...old, [s.id]: result }));
    log(`Checked ${s.name}: ${result.state}`);
  };
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = cleanAddress(address);
    if (!name.trim()) return setProblem('Give the server a name.');
    if (!clean) return setProblem('Use a secure address, such as https://play.example.com');
    const s: ServerEntry = { id: `m${Date.now()}`, name: name.trim(), description: 'Added by you.', tags: [], demo: false, address: clean, art: 'street', hue: 20 };
    saveMine([s, ...mine]);
    log(`Server added: ${s.name}`);
    setAdding(false); setName(''); setAddress(''); setProblem(''); setFilter('All'); setQuery('');
    void check(s);
  };
  const state = (s: ServerEntry) => {
    if (s.demo) return <Status tone="idle">Example, not a real server</Status>;
    const c = checks[s.id];
    if (!c) return <Status tone="idle">Not checked yet</Status>;
    if (c.state === 'checking') return <Status tone="wait">Checking</Status>;
    return c.state === 'online' ? <Status tone="good">Online, {c.players}{c.capacity ? ` of ${c.capacity}` : ''} players</Status> : <Status tone="bad">Offline</Status>;
  };

  return (
    <div className="dx-page">
      <header className="dx-head">
        <h1>{words.servers}</h1>
        <label className="dx-search"><Icon name="search" size={18} /><input id="server-search" type="search" placeholder="Search servers" aria-label="Search servers" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <Button onClick={() => setAdding(true)}>Add server</Button>
      </header>
      <div className="dx-chips" role="group" aria-label="Filters">{FILTERS.map((f) => <button type="button" key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}</div>
      <p className="dx-note">The listed servers are examples that show the design. Add your own server to see its real status.</p>
      {shown.length === 0 ? (
        <div className="dx-empty"><h2>{filter === 'Favorites' ? 'No favorites yet' : filter === 'My servers' ? 'You have not added a server' : 'No server matches'}</h2><p>{filter === 'Favorites' ? 'Tap the star on a server to keep it here.' : filter === 'My servers' ? 'Add one with its secure address and Dylix checks if it is online.' : 'Try another word or choose All.'}</p></div>
      ) : (
        <div className="dx-grid">
          {shown.map((s) => (
            <article className={`dx-card${s.featured && filter === 'All' && !text ? ' dx-card-big' : ''}`} key={s.id}>
              <button type="button" className="dx-card-open" onClick={() => setOpenId(s.id)}>
                <img src={ART[s.art]} alt="" style={{ filter: `hue-rotate(${s.hue}deg)` }} />
                <strong>{s.name}</strong><span>{s.description}</span>{state(s)}
              </button>
              <button type="button" className="dx-star" aria-pressed={favorites.includes(s.id)} aria-label={`Favorite ${s.name}`} onClick={() => favorite(s.id)}><Icon name="star" size={20} filled={favorites.includes(s.id)} /></button>
            </article>
          ))}
        </div>
      )}
      {open && (
        <Sheet title={open.name} onClose={() => setOpenId(null)}>
          <p>{open.description}</p>
          <dl className="dx-facts">
            <div><dt>Status</dt><dd>{state(open)}</dd></div>
            <div><dt>Players now</dt><dd>{checks[open.id]?.players ?? 'Unknown'}</dd></div>
            <div><dt>Maximum players</dt><dd>{checks[open.id]?.capacity ?? (open.capacity ? `${open.capacity} (example)` : 'Unknown')}</dd></div>
            <div><dt>Response time</dt><dd>{checks[open.id]?.milliseconds !== undefined ? `${checks[open.id].milliseconds} ms` : 'Not measured'}</dd></div>
            {open.address && <div><dt>Address</dt><dd>{open.address}</dd></div>}
          </dl>
          {checks[open.id]?.detail && <p>{checks[open.id].detail}</p>}
          <p className="dx-note">Joining a server needs the iPhone game engine, which is not configured yet.</p>
          <div className="dx-actions">
            <Button kind="main" onClick={() => { log(`Connect pressed: ${open.name}. No connection was made`); toast('Not connected. The game engine is not configured yet.'); }}>Connect</Button>
            {!open.demo && <Button onClick={() => check(open)} disabled={checks[open.id]?.state === 'checking'}>Check status</Button>}
            {!open.demo && <Button onClick={() => { const on = settings.defaultServer !== open.address; change({ defaultServer: on ? open.address! : '' }); toast(on ? 'Saved as your default server.' : 'Default server cleared.'); }}>{settings.defaultServer === open.address ? 'Clear default' : 'Make default'}</Button>}
            {!open.demo && <Button kind="danger" onClick={() => { if (settings.defaultServer === open.address) change({ defaultServer: '' }); saveMine(mine.filter((m) => m.id !== open.id)); setOpenId(null); log(`Server removed: ${open.name}`); }}>Remove</Button>}
          </div>
        </Sheet>
      )}
      {adding && (
        <Sheet title="Add server" onClose={() => setAdding(false)}>
          <form className="dx-form" onSubmit={add} noValidate>
            <label>Name<input id="server-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
            <label>Secure address<input id="server-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="https://play.example.com" inputMode="url" autoCapitalize="none" autoCorrect="off" autoComplete="off" /></label>
            <p className="dx-note">Dylix asks the server for its public status page. iPhone apps can only read addresses that start with https.</p>
            {problem && <p className="dx-error" role="alert">{problem}</p>}
            <button type="submit" className="dx-btn dx-btn-main"><span>Add server</span></button>
          </form>
        </Sheet>
      )}
    </div>
  );
}
