import { useEffect, useRef, useState } from 'react';
import STATIONS from '../../data/stations.js';
import { CloseIcon } from '../ui/Icons.jsx';

const STORAGE_KEY = 'cs2-wiki-radio';

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

/**
 * Optional background music: a floating radio with selectable stations.
 * Music never starts by itself; the user opens the panel and presses play.
 * Lives in Layout, so the music keeps playing while you change pages.
 */
export default function RadioPlayer() {
  const saved = loadSettings();
  const [open, setOpen] = useState(false);
  const [stationId, setStationId] = useState(saved.stationId ?? STATIONS[0].id);
  const [volume, setVolume] = useState(saved.volume ?? 0.5);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState(null);
  const audioRef = useRef(null);
  const stationRef = useRef(null); // station currently loading/playing
  const mirrorRef = useRef(0); // which of its mirror URLs is in use
  const playRef = useRef(null);

  const station = STATIONS.find((s) => s.id === stationId) ?? STATIONS[0];

  // Create the <audio> element once and listen to its events
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audioRef.current = audio;

    const onPlaying = () => {
      setBuffering(false);
      setError(null);
    };
    const onWaiting = () => setBuffering(true);
    const onError = () => {
      if (!audio.getAttribute('src')) return; // ignore errors caused by our own stop()
      // Try the station's next mirror server before giving up
      const current = stationRef.current;
      if (current && mirrorRef.current < current.urls.length - 1) {
        playRef.current(current, mirrorRef.current + 1);
        return;
      }
      setPlaying(false);
      setBuffering(false);
      setError('This station is unavailable right now. Try another one.');
    };

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('error', onError);
    };
  }, []);

  // Apply volume changes
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // Remember the chosen station and volume
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ stationId, volume }));
    } catch {
      // ignore: storage unavailable
    }
  }, [stationId, volume]);

  function play(target = station, mirror = 0) {
    const audio = audioRef.current;
    if (!audio) return;
    stationRef.current = target;
    mirrorRef.current = mirror;
    setError(null);
    setBuffering(true);
    setPlaying(true);
    // Live streams: always reconnect so we hear "now", not old buffered audio
    audio.src = target.urls[mirror];
    audio.volume = volume;
    audio.play().catch((err) => {
      // AbortError = we switched source mid-load (normal). Network/format
      // failures also fire the 'error' event, which handles the mirror fallback.
      if (err?.name === 'NotAllowedError') {
        setPlaying(false);
        setBuffering(false);
        setError('Your browser blocked playback. Press play again.');
      }
    });
  }
  playRef.current = play; // lets the 'error' listener call the latest play()

  function stop() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src'); // drop the stream connection
    audio.load();
    setPlaying(false);
    setBuffering(false);
  }

  function selectStation(next) {
    setStationId(next.id);
    if (playing || buffering) play(next); // switch live if already on air
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <section
          aria-label="Radio"
          className="clip-corner w-[min(340px,calc(100vw-32px))] border border-line bg-[#0e1115]/98 shadow-2xl shadow-black/60 backdrop-blur"
        >
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="font-display text-base font-bold tracking-wider uppercase">Armory radio</p>
              <p className="font-mono text-[10px] text-muted">Optional background music</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-9 w-9 items-center justify-center text-muted hover:text-text"
              aria-label="Close radio"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </header>

          {/* Now playing + controls */}
          <div className="flex items-center gap-4 px-4 py-4">
            <button
              type="button"
              onClick={() => (playing ? stop() : play())}
              className="flex h-12 w-12 shrink-0 items-center justify-center bg-accent text-ink hover:bg-[#ffb547]"
              aria-label={playing ? 'Stop' : 'Play'}
            >
              {playing ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="6" width="12" height="12" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-mono text-[10px] tracking-wider uppercase">
                {playing && !buffering && (
                  <>
                    <span className="h-1.5 w-1.5 animate-pulse bg-[#eb4b4b]" />
                    <span className="text-[#eb4b4b]">Live</span>
                  </>
                )}
                {buffering && <span className="text-accent">Connecting…</span>}
                {!playing && !buffering && <span className="text-muted">Stopped</span>}
              </p>
              <p className="truncate font-display text-lg font-bold uppercase">{station.name}</p>
              <p className="truncate text-xs text-muted">{station.genre}</p>
            </div>
            <Equalizer active={playing && !buffering} />
          </div>

          <label className="flex items-center gap-3 px-4 pb-4 font-mono text-[10px] text-muted uppercase">
            Vol
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="h-1 flex-1 cursor-pointer accent-[#ff9f1c]"
              aria-label="Volume"
            />
            <span className="w-8 text-right text-soft">{Math.round(volume * 100)}</span>
          </label>

          {error && (
            <p role="alert" className="mx-4 mb-4 border border-[#5a2323] bg-[#1d1214] px-3 py-2 text-xs text-[#ff6b6b]">
              {error}
            </p>
          )}

          {/* Station list: real radio inputs, so keyboard arrows work too */}
          <fieldset className="border-t border-line">
            <legend className="sr-only">Choose a station</legend>
            {STATIONS.map((s) => {
              const active = s.id === stationId;
              return (
                <label
                  key={s.id}
                  className={`flex cursor-pointer items-center gap-3 border-b border-line px-4 py-3 last:border-0 ${
                    active ? 'bg-panel-2' : 'hover:bg-panel'
                  }`}
                >
                  <input
                    type="radio"
                    name="radio-station"
                    value={s.id}
                    checked={active}
                    onChange={() => selectStation(s)}
                    className="h-4 w-4 accent-[#ff9f1c]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-medium ${active ? 'text-accent' : ''}`}>{s.name}</span>
                    <span className="block truncate font-mono text-[10px] text-muted uppercase">{s.genre}</span>
                  </span>
                  {active && playing && <Equalizer active={!buffering} small />}
                </label>
              );
            })}
          </fieldset>

          <p className="border-t border-line px-4 py-2 font-mono text-[10px] text-muted">
            Streams by{' '}
            <a href="https://somafm.com" target="_blank" rel="noreferrer" className="text-soft hover:text-accent">
              SomaFM
            </a>{' '}
            · listener-supported radio
          </p>
        </section>
      )}

      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Hide radio' : 'Show radio'}
        className={`clip-corner flex h-12 items-center gap-3 px-5 font-display text-sm font-bold tracking-[0.08em] uppercase shadow-lg shadow-black/50 ${
          playing ? 'bg-accent text-ink' : 'border border-line-2 bg-panel text-text hover:border-accent'
        }`}
      >
        <Equalizer active={playing && !buffering} small dark={playing} />
        {playing ? station.name : 'Radio'}
      </button>
    </div>
  );
}

/* Animated bars that move while music is playing */
function Equalizer({ active, small = false, dark = false }) {
  const height = small ? 'h-3.5' : 'h-6';
  const color = dark ? 'bg-ink' : 'bg-accent';
  return (
    <span className={`flex items-end gap-[2px] ${height}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={`w-[3px] ${color} ${active ? 'eq-bar' : ''}`}
          style={{ height: active ? undefined : '30%', animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}
