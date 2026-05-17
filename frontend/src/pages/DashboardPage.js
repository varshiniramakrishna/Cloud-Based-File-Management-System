import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useDropzone } from 'react-dropzone';
import { filesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import FileCard from '../components/FileCard';
import StatsBar from '../components/StatsBar';
import {
  Cloud, Upload, LogOut, Search, RefreshCw,
  FolderOpen, Filter
} from 'lucide-react';

const CATEGORIES = ['all', 'image', 'pdf', 'document', 'archive'];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [files, setFiles] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchFiles = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const { data } = await filesAPI.getFiles({ page, search, category, limit: 12 });
      setFiles(data.files);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await filesAPI.getStats();
      setStats(data);
    } catch {}
  }, []);

  useEffect(() => {
    fetchFiles(1);
    fetchStats();
  }, [fetchFiles, fetchStats]);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (!acceptedFiles.length) return;
    setUploading(true);
    setUploadProgress(0);

    for (const file of acceptedFiles) {
      const formData = new FormData();
      formData.append('file', file);
      try {
        await filesAPI.upload(formData, setUploadProgress);
        toast.success(`${file.name} uploaded!`);
      } catch (err) {
        toast.error(err.response?.data?.error || `Failed to upload ${file.name}`);
      }
    }

    setUploading(false);
    setUploadProgress(0);
    fetchFiles(1);
    fetchStats();
  }, [fetchFiles, fetchStats]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this file permanently?')) return;
    try {
      await filesAPI.deleteFile(id);
      toast.success('File deleted');
      fetchFiles(pagination.page);
      fetchStats();
    } catch {
      toast.error('Failed to delete file');
    }
  };

  const handleDownload = async (id, name) => {
    try {
      const { data } = await filesAPI.getDownloadUrl(id);
      const a = document.createElement('a');
      a.href = data.url;
      a.download = name;
      a.click();
    } catch {
      toast.error('Failed to get download link');
    }
  };

  return (
    <div className="dashboard" {...getRootProps()}>
      <input {...getInputProps()} />

      {/* Drag overlay */}
      {isDragActive && (
        <div className="drag-overlay">
          <Upload size={60} />
          <p>Drop files to upload</p>
        </div>
      )}

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <Cloud size={28} />
          <span>CloudVault</span>
        </div>
        <div className="nav-user">
          <span className="user-greeting">Hello, <strong>{user?.username}</strong></span>
          <button className="btn-logout" onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </nav>

      <main className="dashboard-main">
        {/* Stats */}
        {stats && <StatsBar stats={stats} />}

        {/* Controls */}
        <div className="controls-row">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <Filter size={16} />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`filter-btn ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          <div className="action-btns">
            <button className="btn-icon" onClick={() => fetchFiles(pagination.page)} title="Refresh">
              <RefreshCw size={18} />
            </button>
            <button className="btn-upload" onClick={open} disabled={uploading}>
              <Upload size={18} />
              {uploading ? `Uploading ${uploadProgress}%` : 'Upload Files'}
            </button>
          </div>
        </div>

        {/* Upload progress bar */}
        {uploading && (
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
          </div>
        )}

        {/* Files grid */}
        {loading ? (
          <div className="loading-grid">
            {Array(6).fill(0).map((_, i) => <div key={i} className="file-skeleton" />)}
          </div>
        ) : files.length === 0 ? (
          <div className="empty-state">
            <FolderOpen size={64} />
            <h3>No files yet</h3>
            <p>Drag & drop files here or click "Upload Files" to get started</p>
          </div>
        ) : (
          <div className="files-grid">
            {files.map((file) => (
              <FileCard
                key={file._id}
                file={file}
                onDelete={handleDelete}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="pagination">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                className={`page-btn ${p === pagination.page ? 'active' : ''}`}
                onClick={() => fetchFiles(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
