import type { Brew } from '../types/brew';
import ExportDialog from './ExportDialog';

interface Props {
  brew: Brew;
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareModal({ brew, isOpen, onClose }: Props) {
  return isOpen ? <ExportDialog brew={brew} kind="sticker" onClose={onClose} /> : null;
}
