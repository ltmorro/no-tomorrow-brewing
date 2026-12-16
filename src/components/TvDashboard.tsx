import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { Brew } from '../types/brew';

const REFRESH_INTERVAL = 5 * 60 * 1000;
const MASTER_LOG_URL = import.meta.env.PUBLIC_MASTER_LOG_URL;

interface Tap {
  id: Brew['id'];
  name: Brew['name'];
  style: Brew['style'];
  abv: Brew['abv'];
  ibu: Brew['ibu'];
  og: Brew['og'];
  status: 'On Tap' | 'Kicked';
}

function isTap(tap: { status: string }): tap is { status: Tap['status'] } {
  return tap.status === 'On Tap' || tap.status === 'Kicked';
}

async function fetchTaps(signal: AbortSignal): Promise<Tap[]> {
  if (!MASTER_LOG_URL) {
    const { sampleBrews } = await import('../data/sample');
    return sampleBrews.filter((brew): brew is Brew & { status: Tap['status'] } => isTap(brew));
  }

  const response = await fetch(MASTER_LOG_URL, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error(`Tap list request failed (${response.status})`);

  const csv = await response.text();
  const { data, meta, errors } = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: 'greedy',
  });
  if (errors.length || !meta.fields?.includes('name') || !meta.fields.includes('status')) {
    throw new Error('Tap list CSV did not contain valid brew records');
  }

  const taps: Tap[] = [];
  for (const row of data) {
    if (!row.name || !isTap(row)) continue;
    taps.push({
      id: row.id,
      name: row.name,
      style: row.style,
      abv: Number.parseFloat(row.abv),
      ibu: Number.parseInt(row.ibu, 10),
      og: Number.parseFloat(row.og),
      status: row.status,
    });
  }
  return taps;
}

export default function TvDashboard({ logoUrl }: { logoUrl: string }) {
  const [taps, setTaps] = useState<Tap[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let nextRefresh: ReturnType<typeof setTimeout>;
    let controller: AbortController;

    async function refresh() {
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const data = await fetchTaps(controller.signal);
        if (disposed) return;
        setTaps(data);
        setLastUpdated(new Date());
        setFailed(false);
      } catch {
        if (!disposed) setFailed(true);
      } finally {
        clearTimeout(timeout);
        if (!disposed) nextRefresh = setTimeout(refresh, REFRESH_INTERVAL);
      }
    }

    refresh();
    return () => {
      disposed = true;
      clearTimeout(nextRefresh);
      controller.abort();
    };
  }, []);

  const pouring = taps.filter((tap) => tap.status === 'On Tap');
  const kicked = taps.filter((tap) => tap.status === 'Kicked');

  return (
    <div className="tv-dashboard">
      <header className="tv-heading">
        <img src={logoUrl} alt="No Tomorrow Brewing" width="100" height="100" />
        <h1>On Tap</h1>
        {lastUpdated && (
          <span className="tv-pouring">
            {pouring.length} {failed ? 'last listed' : 'pouring'}
          </span>
        )}
      </header>

      {taps.length ? (
        <div className="tv-taps">
          {[...pouring, ...kicked].map((tap) => (
            <article className="tv-tap" key={tap.id || tap.name}>
              <div>
                <h2>{tap.name}</h2>
                <p>{tap.style}</p>
              </div>
              <div className="tv-tap-details">
                {tap.status === 'Kicked' && <span className="tv-kicked">Kicked</span>}
                {tap.abv > 0 && (
                  <strong>
                    {tap.abv}
                    <small>% ABV</small>
                  </strong>
                )}
                {tap.ibu > 0 && <span>{tap.ibu} IBU</span>}
                {tap.og > 0 && <span>OG {tap.og.toFixed(3)}</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="tv-empty" role="status">
          {failed
            ? 'Tap list unavailable.'
            : lastUpdated
              ? 'No beers currently pouring.'
              : 'Loading tap list…'}
        </p>
      )}

      <footer className="tv-footer">
        <span>notomorrowbrewing.com</span>
        <span role="status">
          {!MASTER_LOG_URL ? (
            'Sample tap list'
          ) : (
            <>
              {failed && 'Refresh failed'}
              {failed && lastUpdated && ' · '}
              {lastUpdated && (
                <>
                  Updated{' '}
                  <time dateTime={lastUpdated.toISOString()}>
                    {lastUpdated.toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </time>
                </>
              )}
            </>
          )}
        </span>
      </footer>
    </div>
  );
}
