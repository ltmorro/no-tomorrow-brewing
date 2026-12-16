import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Barcode from 'react-barcode';
import { QRCodeSVG } from 'qrcode.react';
import type { Brew } from '../types/brew';
import Orbit, { inkFor } from './Orbit';
import './export.css';

type Props = { brew: Brew; kind: 'label' | 'sticker'; onClose: () => void };
const dark = '#211e29';
const cream = '#f3ebd9';

async function image(source: string | SVGElement) {
  const img = new Image();
  img.src =
    typeof source === 'string'
      ? source
      : 'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(new XMLSerializer().serializeToString(source));
  await img.decode();
  return img;
}

// Compose the preview at export resolution so the downloaded PNG is identical.
async function render(canvas: HTMLCanvasElement, source: HTMLDivElement, brew: Brew, label: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas unavailable');
  const [orbit, qr, code] = source.querySelectorAll('svg');
  const [logo, art, matrix, bars] = await Promise.all([
    image('/favicon.svg'),
    image(orbit),
    label && image(qr),
    label && image(code),
    document.fonts.load('700 72px "Josefin Sans"'),
    document.fonts.load('400 42px "DM Mono"'),
    document.fonts.load('500 42px "IBM Plex Sans"'),
  ]);
  const ink = inkFor(brew.name);
  const text = (s: string, y: number, size: number, width = 984, color = cream, x = 540) => {
    ctx.fillStyle = color;
    ctx.font =
      y === 1544 || y === 1166
        ? `400 ${size}px "DM Mono", monospace`
        : y >= 1041
          ? `500 ${size}px "IBM Plex Sans", sans-serif`
          : `700 ${size}px "Josefin Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(s, x, y, width);
  };
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, 1080, canvas.height);
  ctx.drawImage(logo, 477, 24, 126, 126);
  text('NO TOMORROW BREWING CO.', 202, 44, 900);
  ctx.drawImage(art, 0, 228, 1080, 675);
  text(brew.name.toUpperCase(), 983, 90, 980, ink);
  text(`${brew.style}   /   ${brew.abv}% ABV`, 1041, 42);
  if (!label || !matrix || !bars) return;
  ctx.fillStyle = cream;
  ctx.fillRect(0, 1080, 1080, 540);
  const date = new Date(brew.brew_date.length === 10 ? brew.brew_date + 'T00:00:00' : brew.brew_date);
  const brewed = Number.isFinite(date.valueOf())
    ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '—';
  text(`${brew.ibu} IBU   /   Brewed ${brewed}`, 1166, 48, 960, dark);
  text(brew.hops ? 'Hops   /   ' + brew.hops : 'No Tomorrow Brewing Co.', 1234, 41, 960, dark);
  ctx.fillStyle = dark;
  ctx.fillRect(60, 1276, 960, 3);
  ctx.drawImage(matrix, 753, 1300, 270, 270);
  ctx.drawImage(bars, 78, 1350, 578, 128);
  text(brew.id, 1544, 42, 580, dark, 367);
  text('Scan for batch notes', 1590, 26, 280, dark, 888);
}

export default function ExportDialog({ brew, kind, onClose }: Props) {
  const label = kind === 'label';
  const url = 'https://notomorrowbrewing.com/beer/' + encodeURIComponent(brew.id);
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sources = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File>();
  const [message, setMessage] = useState('');
  useEffect(() => {
    const node = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    let active = true;
    const target = canvas.current!;
    const failed = () => {
      if (active) setMessage('Could not make the PNG. Close and try again.');
    };
    render(target, sources.current!, brew, label)
      .then(() => {
        target.toBlob((blob) => {
          if (!blob) return failed();
          if (active) setFile(new File([blob], `${brew.id}-${kind}.png`, { type: 'image/png' }));
        });
      })
      .catch(failed);
    return () => {
      active = false;
    };
  }, [brew, kind, label]);

  function download() {
    if (!file) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: brew.name, text: url });
    } catch (error) {
      if ((error as Error).name !== 'AbortError')
        setMessage('Sharing failed. Download the PNG instead.');
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Link copied');
    } catch {
      setMessage('Copy the link above manually.');
    }
  }
  return createPortal(
    <dialog
      ref={dialog}
      className="export"
      aria-label={`${brew.name} ${kind}`}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div>
        <header>
          <h2>{label ? 'Batch label' : 'Share beer'}</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div hidden ref={sources}>
          <Orbit name={brew.name} prefix="export-" />
          {label && (
            <QRCodeSVG value={url} size={540} level="M" marginSize={4} bgColor={cream} fgColor={dark} />
          )}
          {label && (
            <Barcode
              value={brew.id}
              width={5}
              height={128}
              displayValue={false}
              margin={0}
              background={cream}
              lineColor={dark}
            />
          )}
        </div>
        <canvas
          ref={canvas}
          aria-label={`${brew.name} ${kind}`}
          width={1080}
          height={label ? 1620 : 1080}
        />
        <p>{label ? '1080 × 1620 px' : <a href={url}>{url}</a>}</p>
        <div className="export-buttons">
          <button type="button" disabled={!file} onClick={download}>
            Download PNG
          </button>
          {!label && (
            <button type="button" onClick={copy}>
              Copy link
            </button>
          )}
          {!label && file && navigator.canShare?.({ files: [file] }) && (
            <button type="button" onClick={share}>
              Share
            </button>
          )}
        </div>
        <div role="status">{message}</div>
      </div>
    </dialog>,
    document.body,
  );
}
