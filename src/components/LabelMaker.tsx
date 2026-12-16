import { useState } from 'react';
import type { Brew } from '../types/brew';
import ExportDialog from './ExportDialog';

export default function LabelMaker({ brew }: { brew: Brew }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        title="Generate printable label"
        aria-label={`Label for ${brew.name}`}
        onClick={() => setOpen(true)}
      >
        Label
      </button>
      {open && <ExportDialog brew={brew} kind="label" onClose={() => setOpen(false)} />}
    </>
  );
}
