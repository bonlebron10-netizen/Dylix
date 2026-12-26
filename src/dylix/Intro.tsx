import { useEffect, useRef, useState } from 'react';

import { INTRO_MUSIC, INTRO_SECONDS, INTRO_VIDEO, LOGO } from './config';
import { pickVideoSeconds } from './speed';
import { useStore, useWords } from './store';

type Stage = 'text' | 'logo' | 'video';

/** The opening: message, then the DLX logo, then the video with a loading bar. It cannot be skipped. */
export default function Intro({ onDone }: { onDone: () => void }): React.JSX.Element {
  const words = useWords();
  const { settings } = useStore();
  const [stage, setStage] = useState<Stage>('text');
  const [part, setPart] = useState(0);
  const [videoSeconds] = useState(pickVideoSeconds);
  const video = useRef<HTMLVideoElement>(null);
  const music = useRef<HTMLAudioElement>(null);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });

  useEffect(() => {
    const started = performance.now();
    const logoAt = INTRO_SECONDS.text;
    const videoAt = logoAt + INTRO_SECONDS.logo;
    const timer = setInterval(() => {
      const now = (performance.now() - started) / 1000;
      if (now >= videoAt + videoSeconds) {
        clearInterval(timer);
        done.current();
      } else if (now >= videoAt) {
        setStage('video');
        setPart((now - videoAt) / videoSeconds);
      } else if (now >= logoAt) setStage('logo');
    }, 100);
    return () => clearInterval(timer);
  }, [videoSeconds]);

  useEffect(() => {
    const player = video.current;
    const song = music.current;
    if (stage !== 'video' || !player) return;
    const play = (): void => {
      player.muted = true; // iPhone only starts silent video by itself
      player.play()?.catch(() => undefined);
      // Silent if there is no song. A web browser waits for a tap before it allows sound.
      if (document.hidden) song?.pause();
      else song?.play()?.catch(() => undefined);
    };
    play();
    // If Low Power Mode stopped the video, a tap starts it. The same when coming back to the app.
    document.addEventListener('pointerdown', play);
    document.addEventListener('visibilitychange', play);
    return () => {
      document.removeEventListener('pointerdown', play);
      document.removeEventListener('visibilitychange', play);
      song?.pause();
    };
  }, [stage]);

  const percent = Math.floor(part * 100);
  return (
    <div className="dx-intro" data-stage={stage}>
      {/* Loaded from the start, so it is ready when its turn comes */}
      <video ref={video} className="dx-intro-video" src={INTRO_VIDEO} muted loop playsInline preload="auto" aria-hidden="true" />
      {settings.music && <audio ref={music} src={INTRO_MUSIC} loop preload="auto" />}
      {stage === 'text' && (
        <div className="dx-intro-text">
          <h1>{words.introTitle}</h1>
          <p>{words.introBody}</p>
        </div>
      )}
      {stage === 'logo' && <img className="dx-intro-logo" src={LOGO} alt="DLX" />}
      {stage === 'video' && (
        <div className="dx-intro-bar">
          <div className="dx-intro-line">
            <strong>DYLIX</strong>
            <span>{words.loading} {percent}%</span>
          </div>
          <div className="dx-intro-track" role="progressbar" aria-label={words.loading} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
            <i style={{ transform: `scaleX(${part})` }} />
          </div>
        </div>
      )}
    </div>
  );
}
