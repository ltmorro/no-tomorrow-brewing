import { useState } from 'react';

interface SpotifyEmbedProps {
  spotifyId: string;
  spotifyType?: 'album' | 'playlist';
  title?: string;
}

export default function SpotifyEmbed({
  spotifyId,
  spotifyType = 'album',
  title = 'Brewed listening to',
}: SpotifyEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const path = spotifyType + '/' + encodeURIComponent(spotifyId);
  return (
    <div
      style={{
        padding: '18px',
        background: '#211e29',
        color: '#f3ebd9',
        fontFamily: "IBM Plex Sans, sans-serif",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          className="flex gap-3 items-center py-2"
          onClick={() => setPlaying(!playing)}
          aria-expanded={playing}
        >
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
            <circle cx="13" cy="13" r="12" fill="#f56600" />
            <path d={playing ? 'M8 12h10v2H8z' : 'M10 7l9 6-9 6z'} fill="#211e29" />
          </svg>
          {playing ? 'Close player' : title}
        </button>
        <a
          className="underline text-sm underline-offset-4"
          href={'https://open.spotify.com/' + path}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open Spotify
        </a>
      </div>
      {playing && (
        <iframe
          className="mt-4"
          src={'https://open.spotify.com/embed/' + path + '?theme=0'}
          width="100%"
          height="152"
          allow="encrypted-media; fullscreen; picture-in-picture"
          title={title}
        />
      )}
    </div>
  );
}
