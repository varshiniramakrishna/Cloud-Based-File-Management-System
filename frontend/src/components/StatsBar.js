import React from 'react';
import { Files, HardDrive, Download } from 'lucide-react';

const formatSize = (bytes) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

export default function StatsBar({ stats }) {
  const usedPct = Math.min((stats.storageUsed / stats.storageLimit) * 100, 100).toFixed(1);

  return (
    <div className="stats-bar">
      <div className="stat-card">
        <Files size={20} />
        <div>
          <span className="stat-value">{stats.totalFiles}</span>
          <span className="stat-label">Total Files</span>
        </div>
      </div>
      <div className="stat-card">
        <Download size={20} />
        <div>
          <span className="stat-value">{stats.totalDownloads}</span>
          <span className="stat-label">Downloads</span>
        </div>
      </div>
      <div className="stat-card storage">
        <HardDrive size={20} />
        <div>
          <span className="stat-value">{formatSize(stats.storageUsed)} / {formatSize(stats.storageLimit)}</span>
          <span className="stat-label">Storage Used</span>
          <div className="storage-bar">
            <div className="storage-fill" style={{ width: `${usedPct}%`, background: usedPct > 80 ? '#f87171' : '#4ade80' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
