'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Trash2, Download, Upload, X, Search, 
  Image as ImageIcon, FolderOpen, RefreshCw,
  File, Grid, List, Eye
} from 'lucide-react';
import { apiUrl } from '@/lib/config';

interface MediaFile {
  name: string;
  path: string;
  url: string;
  subdir: string;
  size: number;
  modified: number;
  isImage: boolean;
  ext: string;
}

export default function MediaManager() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [subdirs, setSubdirs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubdir, setSelectedSubdir] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadSubdir, setUploadSubdir] = useState('');

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<MediaFile | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<MediaFile | null>(null);

  // ============================================================
  // FETCH FILES
  // ============================================================

  const fetchFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl('/media/list.php'));
      const json = await res.json();
      if (json.status === 'success') {
        setFiles(json.data.all || []);
        setSubdirs(json.data.subdirs || []);
      } else {
        setError(json.message || 'Failed to load media');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // ============================================================
  // FILTER FILES
  // ============================================================

  const filteredFiles = files.filter((file) => {
    // Filter by subdir
    if (selectedSubdir !== 'all' && file.subdir !== selectedSubdir) {
      return false;
    }
    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return file.name.toLowerCase().includes(query);
    }
    return true;
  });

  // ============================================================
  // DELETE FILE
  // ============================================================

  const handleDelete = async (file: MediaFile) => {
    if (!confirm(`آیا از حذف "${file.name}" مطمئن هستید؟`)) return;
    
    try {
      const res = await fetch(apiUrl('/media/list.php'), {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: file.path }),
      });
      const json = await res.json();
      if (json.status === 'success') {
        await fetchFiles();
        setDeleteTarget(null);
      } else {
        alert(json.message || 'خطا در حذف فایل');
      }
    } catch (err) {
      alert('خطای شبکه');
    }
  };

  // ============================================================
  // DOWNLOAD FILE
  // ============================================================

  const handleDownload = (file: MediaFile) => {
    window.open(file.url, '_blank');
  };

  // ============================================================
  // UPLOAD FILE
  // ============================================================

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      alert('فرمت فایل پشتیبانی نمی‌شود');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('حجم فایل نباید بیشتر از ۱۰ مگابایت باشد');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subdir', uploadSubdir);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', apiUrl('/media/list.php'));
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setUploadProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status === 200) {
          const json = JSON.parse(xhr.responseText);
          if (json.status === 'success') {
            fetchFiles();
            setUploadSubdir('');
            if (fileInputRef.current) fileInputRef.current.value = '';
          } else {
            alert(json.message || 'خطا در آپلود');
          }
        } else {
          alert('خطا در آپلود');
        }
        setIsUploading(false);
        setUploadProgress(0);
      };
      xhr.onerror = () => {
        alert('خطای شبکه');
        setIsUploading(false);
        setUploadProgress(0);
      };
      xhr.send(formData);
    } catch (err) {
      alert('خطای شبکه');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  // ============================================================
  // REPLACE FILE
  // ============================================================

  const handleReplace = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replaceTarget) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      alert('فرمت فایل پشتیبانی نمی‌شود');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subdir', replaceTarget.subdir === 'root' ? '' : replaceTarget.subdir);
      formData.append('filename', replaceTarget.name);

      const res = await fetch(apiUrl('/media/list.php'), {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (json.status === 'success') {
        await fetchFiles();
        setReplaceTarget(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        alert(json.message || 'خطا در جایگزینی');
      }
    } catch (err) {
      alert('خطای شبکه');
    } finally {
      setIsUploading(false);
    }
  };

  // ============================================================
  // FORMAT SIZE
  // ============================================================

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('fa-IR');
  };

  // ============================================================
  // RENDER
  // ============================================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* ===== HEADER ===== */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--ult-text-primary)' }}>
            مدیریت رسانه
          </h1>
          <p className="text-sm" style={{ color: 'var(--ult-text-muted)' }}>
            {files.length} فایل · {subdirs.length} پوشه
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchFiles}
            className="p-2 rounded-xl transition hover:bg-white/5"
            style={{ color: 'var(--ult-text-secondary)' }}
          >
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* ===== TOOLBAR ===== */}
      <div
        className="rounded-3xl p-4 mb-6"
        style={{
          backgroundColor: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div className="flex flex-wrap gap-3 items-center">
          {/* Upload */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--ult-primary)',
                color: '#ffffff',
              }}
            >
              <Upload className="h-4 w-4" />
              {isUploading ? `آپلود ${uploadProgress}%` : 'آپلود'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            <select
              value={uploadSubdir}
              onChange={(e) => setUploadSubdir(e.target.value)}
              className="rounded-xl px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            >
              <option value="">ریشه</option>
              {subdirs.map((dir) => (
                <option key={dir} value={dir}>{dir}</option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'var(--ult-text-muted)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در فایل‌ها..."
              className="w-full rounded-2xl px-4 py-2 pr-10 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>

          {/* Subdir Tabs */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedSubdir('all')}
              className={`px-3 py-1 rounded-full text-xs transition ${
                selectedSubdir === 'all'
                  ? 'bg-ult-primary text-white'
                  : 'bg-white/5 text-ult-text-muted hover:text-ult-text-primary'
              }`}
            >
              همه
            </button>
            {subdirs.map((dir) => (
              <button
                key={dir}
                onClick={() => setSelectedSubdir(dir)}
                className={`px-3 py-1 rounded-full text-xs transition ${
                  selectedSubdir === dir
                    ? 'bg-ult-primary text-white'
                    : 'bg-white/5 text-ult-text-muted hover:text-ult-text-primary'
                }`}
              >
                {dir}
              </button>
            ))}
          </div>

          {/* View Toggle */}
          <div className="flex gap-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition ${
                viewMode === 'grid' ? 'bg-white/10' : 'hover:bg-white/5'
              }`}
              style={{ color: viewMode === 'grid' ? 'var(--ult-text-primary)' : 'var(--ult-text-muted)' }}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-xl transition ${
                viewMode === 'list' ? 'bg-white/10' : 'hover:bg-white/5'
              }`}
              style={{ color: viewMode === 'list' ? 'var(--ult-text-primary)' : 'var(--ult-text-muted)' }}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ===== ERROR ===== */}
      {error && (
        <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* ===== GALLERY ===== */}
      {filteredFiles.length === 0 ? (
        <div className="text-center py-20" style={{ color: 'var(--ult-text-muted)' }}>
          <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">هیچ فایلی یافت نشد</p>
          <p className="text-sm mt-2">برای شروع، یک فایل آپلود کنید</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredFiles.map((file) => (
            <div
              key={file.path}
              className="group rounded-2xl overflow-hidden transition hover:scale-[1.02]"
              style={{
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              {/* Image */}
              <div className="relative aspect-square bg-black/20">
                {file.isImage ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '';
                      (e.target as HTMLImageElement).className = 'hidden';
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <File className="h-12 w-12" style={{ color: 'var(--ult-text-muted)' }} />
                  </div>
                )}
                {/* Subdir badge */}
                <span
                  className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-medium"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    color: 'var(--ult-text-primary)',
                  }}
                >
                  {file.subdir}
                </span>
              </div>

              {/* Info */}
              <div className="p-3">
                <div className="text-xs font-medium truncate" style={{ color: 'var(--ult-text-primary)' }}>
                  {file.name}
                </div>
                <div className="text-[10px] flex items-center gap-2" style={{ color: 'var(--ult-text-muted)' }}>
                  <span>{formatSize(file.size)}</span>
                  <span>•</span>
                  <span>{formatDate(file.modified)}</span>
                </div>
              </div>

              {/* Actions (on hover) */}
              <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition bg-black/60 backdrop-blur-sm">
                <button
                  onClick={() => handleDownload(file)}
                  className="p-2 rounded-xl hover:bg-white/20 transition"
                  style={{ color: 'var(--ult-text-primary)' }}
                >
                  <Download className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setReplaceTarget(file)}
                  className="p-2 rounded-xl hover:bg-white/20 transition"
                  style={{ color: 'var(--ult-text-primary)' }}
                >
                  <Upload className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleDelete(file)}
                  className="p-2 rounded-xl hover:bg-red-500/30 transition"
                  style={{ color: '#f87171' }}
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden border border-white/10">
          <table className="w-full text-right text-sm">
            <thead style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
              <tr>
                <th className="p-3 text-xs font-medium" style={{ color: 'var(--ult-text-muted)' }}>فایل</th>
                <th className="p-3 text-xs font-medium" style={{ color: 'var(--ult-text-muted)' }}>پوشه</th>
                <th className="p-3 text-xs font-medium" style={{ color: 'var(--ult-text-muted)' }}>حجم</th>
                <th className="p-3 text-xs font-medium" style={{ color: 'var(--ult-text-muted)' }}>تاریخ</th>
                <th className="p-3 text-xs font-medium" style={{ color: 'var(--ult-text-muted)' }}>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map((file) => (
                <tr key={file.path} className="border-t border-white/5 hover:bg-white/5">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {file.isImage ? (
                        <img src={file.url} alt={file.name} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <File className="h-8 w-8" style={{ color: 'var(--ult-text-muted)' }} />
                      )}
                      <span className="text-sm" style={{ color: 'var(--ult-text-primary)' }}>{file.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-sm" style={{ color: 'var(--ult-text-secondary)' }}>{file.subdir}</td>
                  <td className="p-3 text-sm" style={{ color: 'var(--ult-text-secondary)' }}>{formatSize(file.size)}</td>
                  <td className="p-3 text-sm" style={{ color: 'var(--ult-text-secondary)' }}>{formatDate(file.modified)}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownload(file)}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition"
                        style={{ color: 'var(--ult-text-muted)' }}
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setReplaceTarget(file)}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition"
                        style={{ color: 'var(--ult-text-muted)' }}
                      >
                        <Upload className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(file)}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 transition"
                        style={{ color: '#f87171' }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== REPLACE MODAL ===== */}
      {replaceTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            className="w-full max-w-md rounded-3xl p-6"
            style={{
              backgroundColor: 'var(--ult-card-bg, #1f0f0f)',
              border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold" style={{ color: 'var(--ult-text-primary)' }}>
                جایگزینی فایل
              </h3>
              <button
                onClick={() => setReplaceTarget(null)}
                className="p-2 rounded-full hover:bg-white/10"
                style={{ color: 'var(--ult-text-muted)' }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm mb-4" style={{ color: 'var(--ult-text-secondary)' }}>
              جایگزینی: <span className="font-medium" style={{ color: 'var(--ult-text-primary)' }}>{replaceTarget.name}</span>
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleReplace}
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setReplaceTarget(null)}
                className="flex-1 rounded-full px-4 py-2 text-sm font-medium transition hover:bg-white/5"
                style={{
                  color: 'var(--ult-text-secondary)',
                  border: '1px solid var(--ult-border-light)',
                }}
              >
                لغو
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}