import { FileText } from 'lucide-react';
import { formatSize } from '../utils/format.js';

function extLabel(name) {
  return name.split('.').pop().toUpperCase();
}

export default function FileBadge({ file }) {
  return (
    <div className="file-badge">
      <span className="file-badge__icon">
        <FileText size={18} />
      </span>
      <div className="file-badge__info">
        <div className="file-badge__name" title={file.original_name}>{file.original_name}</div>
        <div className="file-badge__meta">
          {extLabel(file.original_name)} · {formatSize(file.size)}
        </div>
      </div>
    </div>
  );
}
