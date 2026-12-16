import { useEffect, useState } from 'react';
import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';
import type { Brew, TiltReading } from '../types/brew';
import { calculateAttenuation, sortReadingsChronologically } from '../utils/brewCalculations';
import { fetchFermentationDataForBrew } from '../utils/googleSheets';
import LiveGraph from './LiveGraph';
import SpotifyEmbed from './SpotifyEmbed';

export default function FermentationPanel({ brew }: { brew: Brew }) {
  const [readings, setReadings] = useState<TiltReading[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchFermentationDataForBrew(brew).then((data) => {
      if (cancelled) return;
      const valid = data.filter(
        (reading) =>
          Number.isFinite(Date.parse(reading.timestamp)) &&
          Number.isFinite(reading.sg) &&
          reading.sg > 0 &&
          Number.isFinite(reading.temp),
      );
      setReadings(sortReadingsChronologically(valid));
    });
    return () => {
      cancelled = true;
    };
  }, [brew.name, brew.tilt_sheet_id]);

  const latest = readings?.[readings.length - 1];
  const latestDate = latest ? new Date(latest.timestamp) : null;
  const isoBrewDate = parseISO(brew.brew_date);
  const brewDate = isValid(isoBrewDate) ? isoBrewDate : new Date(brew.brew_date);
  const estimatedAbv = latest && brew.og > 1 ? Math.max(0, (brew.og - latest.sg) * 131.25) : null;
  const attenuation = latest && brew.og > 1 ? calculateAttenuation(brew.og, latest.sg) : null;
  const metrics = [
    {
      label: 'Specific gravity',
      value: latest?.sg.toFixed(3),
      target: brew.fg > 0 ? `Target FG ${brew.fg.toFixed(3)}` : null,
    },
    { label: 'Temperature', value: latest?.temp.toFixed(1), unit: '°F' },
    {
      label: 'Estimated ABV',
      value: estimatedAbv?.toFixed(1),
      unit: '%',
      target: brew.abv > 0 ? `Target ${brew.abv}%` : null,
    },
    {
      label: 'Apparent attenuation',
      value: attenuation,
      unit: '%',
      target: brew.og > 0 ? `Original gravity ${brew.og.toFixed(3)}` : null,
    },
  ];

  return (
    <>
      <div className="mission-timestamp" role="status">
        {latestDate ? (
          <span>
            Latest reading{' '}
            <time dateTime={latestDate.toISOString()}>{format(latestDate, 'MMM d, yyyy · h:mm a')}</time>
            <span className="mission-reading-age">
              {' '}
              ({formatDistanceToNow(latestDate, { addSuffix: true })})
            </span>
          </span>
        ) : (
          <span>{readings ? 'No sensor readings available' : 'Loading sensor readings…'}</span>
        )}
        {isValid(brewDate) && <span>Brewed {format(brewDate, 'MMM d, yyyy')}</span>}
      </div>

      <dl className="mission-metrics">
        {metrics.map(({ label, value, unit, target }) => (
          <div key={label}>
            <dt className="mission-label">{label}</dt>
            <dd>
              {value ?? '—'}
              {value != null && unit && <small>{unit}</small>}
            </dd>
            {target && <dd className="mission-target">{target}</dd>}
          </div>
        ))}
      </dl>

      <LiveGraph readings={readings ?? []} brewName={brew.name} loading={!readings} />
      {brew.spotify_id && (
        <div className="mission-soundtrack">
          <SpotifyEmbed
            spotifyId={brew.spotify_id}
            spotifyType={brew.spotify_type}
            title="Brew soundtrack"
          />
        </div>
      )}
    </>
  );
}
