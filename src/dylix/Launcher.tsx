import { Capacitor, SystemBars } from '@capacitor/core';
import { useEffect, useRef, useState } from 'react';

import Icon from './Icons';
import Intro from './Intro';
import Rain from './Rain';
import StoreProvider from './StoreProvider';
import { ART } from './config';
import FilesPage from './screens/FilesPage';
import ModsPage from './screens/ModsPage';
import PlayPage from './screens/PlayPage';
import ServersPage from './screens/ServersPage';
import SettingsPage from './screens/SettingsPage';
import { readJson } from './storage';
import { useStore, useWords } from './store';
import type { PageId } from './types';
import './dylix.css';

const PAGES: { id: PageId; art: string; Screen: () => React.JSX.Element }[] = [
  { id: 'play', art: ART.street, Screen: PlayPage },
  { id: 'servers', art: ART.skyline, Screen: ServersPage },
  { id: 'mods', art: ART.garage, Screen: ModsPage },
  { id: 'files', art: ART.garage, Screen: FilesPage },
  { id: 'settings', art: ART.skyline, Screen: SettingsPage },
];

function Shell() {
  const { settings, page, go } = useStore();
  const words = useWords();
  const [intro, setIntro] = useState(() => settings.intro === 'always' || (settings.intro === 'once' && !readJson('dylix.introSeen', false)));
  const main = useRef<HTMLElement>(null);
  const current = PAGES.find((p) => p.id === page) ?? PAGES[0];
  const zoom = settings.scale / 100;

  useEffect(() => { main.current?.scrollTo?.(0, 0); }, [page]);
  useEffect(() => {
    // Hides the clock and battery on a real iPhone. In a browser there is nothing to hide.
    if (Capacitor.isNativePlatform()) SystemBars.hide().catch(() => undefined);
  }, []);

  return (
    <div className="dx" lang={settings.language} data-theme-name={settings.theme} data-accent={settings.accent} data-motion={settings.animations ? 'on' : 'off'} data-quality={settings.quality}>
      {intro ? <Intro onDone={() => setIntro(false)} /> : (
        <div className="dx-shell" style={{ ['--zoom' as string]: zoom, width: `${100 / zoom}%`, height: `${100 / zoom}%`, transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
          {settings.backgrounds && (
            <div className="dx-back" data-page={page} aria-hidden="true">
              <img key={current.art} src={current.art} alt="" />
              {settings.rain && settings.animations && settings.quality !== 'low' && page === 'play' && <Rain drops={settings.quality === 'high' ? 90 : 40} />}
            </div>
          )}
          <nav className="dx-nav" aria-label="Dylix">
            <span className="dx-nav-logo" aria-hidden="true">D<Icon name="bolt" size={17} filled />X</span>
            {PAGES.map(({ id }) => (
              <button type="button" key={id} aria-current={id === page ? 'page' : undefined} onClick={() => go(id)}>
                <Icon name={id} filled={id === 'play' && id === page} /><span>{words[id]}</span>
              </button>
            ))}
          </nav>
          <main className="dx-main" ref={main} key={page}><current.Screen /></main>
        </div>
      )}
      <div className="dx-dim" style={{ opacity: (100 - settings.brightness) / 100 }} />
    </div>
  );
}

export default function Launcher(): React.JSX.Element {
  return <StoreProvider><Shell /></StoreProvider>;
}
