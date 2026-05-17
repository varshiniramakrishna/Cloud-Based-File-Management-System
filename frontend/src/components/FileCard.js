import React from 'react';
import { Download, Trash2, File, Image, FileText, Archive, Film } from 'lucide-react';

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (date) => new Date(date).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric'
});

const getIcon = (category) => {
  const icons = { image: Image, pdf: FileText, document: FileText, archive: Archive, video: Film };
  const Icon = icons[category] || File;
  return <Icon size={28} />;
};

const getCategoryColor = (category) => ({
  image: '#4ade80', pdf: '#f87171', document: '#60a5fa',
  archive: '#fbbf24', video: '#a78bfa'
}[category] || '#94a3b8');

export default function FileCard({ file, onDelete, onDownload }) {
  return (
    <div className="file-card">
      <div className="file-icon" style={{ color: getCategoryColor(file.category) }}>
        {getIcon(file.category)}
      </div>
      <div className="file-info">
        <p className="file-name" title={file.originalName}>{file.originalName}</p>
        <span className="file-meta">{formatSize(file.size)} · {formatDate(file.createdAt)}</span>
        <span className="file-category">{file.category}</span>
      </div>
      <div className="file-actions">
        <button className="btn-action download" onClick={() => onDownload(file._id, file.originalName)} title="Download">
          <Download size={16} />
        </button>
        <button className="btn-action delete" onClick={() => onDelete(file._id)} title="Delete">
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
