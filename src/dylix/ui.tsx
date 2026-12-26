import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

import Icon from './Icons';

export type Tone = 'good' | 'wait' | 'bad' | 'idle';

export function Status({ tone, children }: { tone: Tone; children: ReactNode }): React.JSX.Element {
  return <span className={`dx-status dx-status-${tone}`}><i />{children}</span>;
}

export function Button({ children, onClick, kind = 'quiet', disabled }: { children: ReactNode; onClick: () => void; kind?: 'main' | 'quiet' | 'danger'; disabled?: boolean }): React.JSX.Element {
  return <button type="button" className={`dx-btn dx-btn-${kind}`} onClick={onClick} disabled={disabled}><span>{children}</span></button>;
}

export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }): React.JSX.Element {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="dx-toggle" onClick={() => onChange(!on)}><i /></button>;
}

export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (value: T) => void }): React.JSX.Element {
  return (
    <div className="dx-choice" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button type="button" key={String(v)} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  );
}

export function Row({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }): React.JSX.Element {
  return (
    <div className="dx-row">
      <div className="dx-row-text"><strong>{title}</strong>{note && <small>{note}</small>}</div>
      {children && <div className="dx-row-end">{children}</div>}
    </div>
  );
}

/** A feature that needs native code first. It has no control, so nothing pretends to work. */
export function Planned({ title, note }: { title: string; note: string }): React.JSX.Element {
  return <Row title={title} note={note}><span className="dx-planned">Planned</span></Row>;
}

export function Progress({ part, label }: { part: number; label: string }): React.JSX.Element {
  const percent = Math.round(part * 100);
  return (
    <div className="dx-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <i style={{ transform: `scaleX(${part})` }} />
    </div>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }): React.JSX.Element {
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !box.current) return;
      const items = box.current.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input, select');
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); before?.focus(); };
  }, []);
  return (
    <div className="dx-sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dx-sheet" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} ref={box}>
        <header><h2 id={id}>{title}</h2><button type="button" className="dx-icon-btn" aria-label="Close" onClick={onClose}><Icon name="close" /></button></header>
        <div className="dx-sheet-body">{children}</div>
      </div>
    </div>
  );
}
