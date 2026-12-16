import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import type { Brew, TiltReading } from '../types/brew';
import { calculateAttenuation, sortReadingsChronologically } from '../utils/brewCalculations';
import { fetchFermentationDataForBrew } from '../utils/googleSheets';
import './strip.css';

const STALE_AFTER = 24 * 60 * 60 * 1000;

export default function FermentationStrip({ brew }: { brew: Brew }) {
  const [reading, setReading] = useState<TiltReading>();

  useEffect(() => {
    let cancelled = false;
    setReading(undefined);
    fetchFermentationDataForBrew(brew).then((data) => {
      if (cancelled) return;
      const readings = sortReadingsChronologically(
        data.filter(
          (item) =>
            Number.isFinite(Date.parse(item.timestamp)) &&
            Number.isFinite(item.sg) &&
            item.sg > 0 &&
            Number.isFinite(item.temp),
        ),
      );
      setReading(readings[readings.length - 1]);
    });
    return () => {
      cancelled = true;
    };
  }, [brew.name, brew.tilt_sheet_id]);

  const timestamp = reading ? new Date(reading.timestamp) : null;
  const stale = timestamp && Date.now() - timestamp.getTime() >= STALE_AFTER;
  const attenuation = reading && brew.og > 1 ? calculateAttenuation(brew.og, reading.sg) : null;

  return (
    <a className="fermentation-strip" href="/mission-control">
      <div className="fermentation-strip__inner">
        <dl className="fermentation-strip__stats">
          <div className="fermentation-strip__batch">
            <dt>Currently fermenting</dt>
            <dd>{brew.name}</dd>
          </div>
          <div>
            <dt>Gravity</dt>
            <dd>{reading?.sg.toFixed(3) ?? '—'}</dd>
          </div>
          <div>
            <dt>Temp</dt>
            <dd>{reading ? `${reading.temp.toFixed(1)}°F` : '—'}</dd>
          </div>
          <div>
            <dt>Attenuation</dt>
            <dd>{attenuation == null ? '—' : `${attenuation}%`}</dd>
          </div>
        </dl>
        <div className="fermentation-strip__tail">
          <span className="fermentation-strip__link">
            Mission Control
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
              <path d="M3.5 12.5 12.5 3.5m-7 0h7v7" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </span>
          {stale && (
            <span className="fermentation-strip__age">
              Last reading{' '}
              <time dateTime={timestamp.toISOString()}>{format(timestamp, 'MMM d, yyyy')}</time>
            </span>
          )}
        </div>
      </div>
    </a>
  );
}
