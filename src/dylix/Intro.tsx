import { useEffect, useRef, useState } from 'react';

import { ART, INTRO_SECONDS } from './config';
import { readJson, writeJson } from './storage';
import { useStore, useWords } from './store';

type Stage = 'text' | 'logo' | 'loading';

/** The opening: message, then the DLX logo, then the dancers with a loading bar. */
export default function Intro({ onDone }: { onDone: () => void }): React.JSX.Element {
  const { settings } = useStore();
  const words = useWords();
  const [stage, setStage] = useState<Stage>('text');
  const [part, setPart] = useState(0);
  const [seenBefore] = useState(() => readJson('dylix.introSeen', false));
  const video = useRef<HTMLVideoElement>(null);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });

  useEffect(() => {
    const started = performance.now();
    const logoAt = INTRO_SECONDS.text;
    const loadingAt = logoAt + INTRO_SECONDS.logo;
    const endAt = loadingAt + INTRO_SECONDS.loading;
    const timer = setInterval(() => {
      const now = (performance.now() - started) / 1000;
      if (now >= endAt) {
        clearInterval(timer);
        writeJson('dylix.introSeen', true);
        done.current();
      } else if (now >= loadingAt) {
        setStage('loading');
        setPart((now - loadingAt) / INTRO_SECONDS.loading);
      } else if (now >= logoAt) setStage('logo');
    }, 100);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (stage !== 'loading' || !video.current) return;
    video.current.muted = true; // iPhone only autoplays silent video
    video.current.play()?.catch(() => undefined); // Low Power Mode blocks it: the still picture stays
  }, [stage]);

  return (
    <div className="dx-intro" data-stage={stage}>
      {/* Loaded from the start, so each part is ready when its turn comes */}
      <video ref={video} className="dx-intro-video" src={ART.dancers} poster={ART.dancersPoster} muted loop playsInline preload="auto" aria-hidden="true" />
      {stage === 'text' && (
        <div className="dx-intro-text">
          <h1>{words.introTitle}</h1>
          <p>{words.introBody}</p>
        </div>
      )}
      {stage === 'logo' && <img className="dx-intro-logo" src={ART.logo} alt="DLX" />}
      {stage === 'loading' && (
        <div className="dx-intro-bar">
          <div className="dx-intro-line">
            <strong>DYLIX</strong>
            <span>{words.loading} {Math.floor(part * 100)}%</span>
          </div>
          <div className="dx-intro-track" role="progressbar" aria-label={words.loading} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(part * 100)}>
            <i style={{ transform: `scaleX(${part})` }} />
          </div>
        </div>
      )}
      {(seenBefore || settings.intro === 'once') && (
        <button type="button" className="dx-intro-skip" onClick={() => { writeJson('dylix.introSeen', true); onDone(); }}>{words.skip}</button>
      )}
    </div>
  );
}
