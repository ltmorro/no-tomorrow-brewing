import { useMemo, useState } from 'react';
import { format, isValid } from 'date-fns';
import type { Brew } from '../types/brew';
import LabelMaker from './LabelMaker';
import ShareModal from './ShareModal';
import { calculateAttenuation } from '../utils/brewCalculations';
import './library.css';

interface Props {
  brews: Brew[];
}

type SortOption = 'newest' | 'oldest' | 'abv-high' | 'abv-low' | 'attenuation' | 'og-high';

export default function LibraryBrowser({ brews }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [abvRange, setAbvRange] = useState<[number, number] | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [openShareId, setOpenShareId] = useState<string | null>(null);

  // Extract unique styles for filter
  const uniqueStyles = useMemo(() => {
    const styles = new Map<string, number>();
    brews.forEach((brew) => {
      const baseStyle = brew.style.split(' ').slice(-1)[0];
      styles.set(baseStyle, (styles.get(baseStyle) || 0) + 1);
    });
    return Array.from(styles.entries()).sort((a, b) => b[1] - a[1]);
  }, [brews]);

  // ABV range presets
  const abvRanges: { label: string; range: [number, number] }[] = [
    { label: 'Session (<5%)', range: [0, 5] },
    { label: 'Standard (5–<7%)', range: [5, 7] },
    { label: 'Strong (7%+)', range: [7, Infinity] },
  ];

  // Filter and sort brews
  const filteredBrews = useMemo(() => {
    let result = [...brews];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(
        (brew) =>
          brew.name.toLowerCase().includes(query) ||
          brew.style.toLowerCase().includes(query) ||
          brew.hops?.toLowerCase().includes(query) ||
          brew.id.toLowerCase().includes(query),
      );
    }

    // Style filter
    if (selectedStyle) {
      result = result.filter((brew) => brew.style.toLowerCase().includes(selectedStyle.toLowerCase()));
    }

    // ABV range filter
    if (abvRange) {
      result = result.filter((brew) => brew.abv >= abvRange[0] && brew.abv < abvRange[1]);
    }

    // Sort
    result.sort((a, b) => {
      const attenuationA = calculateAttenuation(a.og, a.fg);
      const attenuationB = calculateAttenuation(b.og, b.fg);

      switch (sortBy) {
        case 'newest':
          return new Date(b.brew_date).getTime() - new Date(a.brew_date).getTime();
        case 'oldest':
          return new Date(a.brew_date).getTime() - new Date(b.brew_date).getTime();
        case 'abv-high':
          return b.abv - a.abv;
        case 'abv-low':
          return a.abv - b.abv;
        case 'attenuation':
          return attenuationB - attenuationA;
        case 'og-high':
          return b.og - a.og;
        default:
          return 0;
      }
    });

    return result;
  }, [brews, searchQuery, selectedStyle, abvRange, sortBy]);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedStyle || abvRange);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedStyle(null);
    setAbvRange(null);
  };

  return (
    <div>
      <div className="library-controls">
        <label className="library-search">
          <span>Search</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Name, style, hops, or batch ID"
          />
        </label>
        <label>
          <span>Style</span>
          <select
            value={selectedStyle ?? ''}
            onChange={(event) => setSelectedStyle(event.target.value || null)}
          >
            <option value="">All styles</option>
            {uniqueStyles.map(([style, count]) => (
              <option key={style} value={style}>
                {style} ({count})
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>ABV</span>
          <select
            value={abvRange?.[0] ?? ''}
            onChange={(event) =>
              setAbvRange(
                abvRanges.find(({ range }) => String(range[0]) === event.target.value)?.range ?? null,
              )
            }
          >
            <option value="">All strengths</option>
            {abvRanges.map(({ label, range }) => (
              <option key={label} value={range[0]}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Sort by</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortOption)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="abv-high">Highest ABV</option>
            <option value="abv-low">Lowest ABV</option>
            <option value="attenuation">Most attenuated</option>
            <option value="og-high">Highest OG</option>
          </select>
        </label>
      </div>
      <div className="library-results">
        <p aria-live="polite">
          {filteredBrews.length} {filteredBrews.length === 1 ? 'batch' : 'batches'}
          {hasActiveFilters && ` of ${brews.length}`}
        </p>
        {hasActiveFilters && (
          <button type="button" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>
      {filteredBrews.length > 0 ? (
        <ul className="library-list">
          {filteredBrews.map((brew) => (
            <ArchiveRow
              key={brew.id}
              brew={brew}
              isShareOpen={openShareId === brew.id}
              onOpenShare={() => setOpenShareId(brew.id)}
              onCloseShare={() => setOpenShareId(null)}
            />
          ))}
        </ul>
      ) : (
        <p className="library-empty">
          {hasActiveFilters
            ? 'No beers match your search and filters.'
            : 'No batches are available yet.'}
        </p>
      )}
    </div>
  );
}

interface RowProps {
  brew: Brew;
  isShareOpen: boolean;
  onOpenShare: () => void;
  onCloseShare: () => void;
}

function ArchiveRow({ brew, isShareOpen, onOpenShare, onCloseShare }: RowProps) {
  const detailUrl = `/beer/${encodeURIComponent(brew.id)}`;
  const brewDate = new Date(brew.brew_date + (brew.brew_date.length === 10 ? 'T00:00:00' : ''));
  const formattedDate = isValid(brewDate) ? format(brewDate, 'MMM d, yyyy') : null;

  return (
    <li className="library-entry">
      <article className="library-row">
        <div className="library-beer">
          <h2>
            <a href={detailUrl}>{brew.name}</a>
          </h2>
          <p>{brew.style}</p>
        </div>
        <div className="library-strength">
          {brew.abv}% <span>ABV</span>
        </div>
        <p className="library-date">{formattedDate}</p>
        <div className="library-actions">
          <button type="button" onClick={onOpenShare} aria-label={`Share ${brew.name}`}>
            Share
          </button>
          <div className="library-label">
            <LabelMaker brew={brew} />
          </div>
          <a href={detailUrl} className="library-detail" aria-label={`View details for ${brew.name}`}>
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 20 20 4M5 4h15v15" />
            </svg>
          </a>
        </div>
      </article>
      <ShareModal brew={brew} isOpen={isShareOpen} onClose={onCloseShare} />
    </li>
  );
}
