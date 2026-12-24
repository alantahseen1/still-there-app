import { useState } from 'react';
import { ku } from './ku';

const VIDEO = 'UNTFFE_7urc';

/** The last song. YouTube is only contacted after the button is tapped, and it needs internet. */
export function Song() {
  const [playing, setPlaying] = useState(false);
  return (
    <section className="song -mt-2 mb-4 rounded-3xl px-4 py-1.5">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? ku.song.stop : ku.song.play} className="grid size-11 shrink-0 place-items-center rounded-full bg-lamp text-lamp-ink active:opacity-70">
          <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true"><path d={playing ? 'M7 7h10v10H7z' : 'M8 5v14l11-7z'} /></svg>
        </button>
        <div className="min-w-0 leading-normal">
          <h2 className="text-lg font-bold">{ku.song.title}</h2>
          <p className="text-[0.95rem] text-soft">{ku.song.name}</p>
        </div>
        <img src="./song.jpg" alt="" className="ms-auto size-[3.2rem] shrink-0 rounded-xl" />
      </div>
      {playing && (
        <iframe
          className="mt-3 mb-2 aspect-video w-full rounded-xl"
          src={`https://www.youtube-nocookie.com/embed/${VIDEO}?autoplay=1&playsinline=1&rel=0`}
          title={ku.song.name}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </section>
  );
}
