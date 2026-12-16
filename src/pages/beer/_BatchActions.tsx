import { useState } from 'react';
import LabelMaker from '../../components/LabelMaker';
import ShareModal from '../../components/ShareModal';
import type { Brew } from '../../types/brew';

export default function BatchActions({ brew }: { brew: Brew }) {
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <div className="batch-actions">
      <button type="button" onClick={() => setShareOpen(true)}>
        Share this beer
      </button>
      <LabelMaker brew={brew} />
      {shareOpen && <ShareModal brew={brew} isOpen={shareOpen} onClose={() => setShareOpen(false)} />}
    </div>
  );
}
