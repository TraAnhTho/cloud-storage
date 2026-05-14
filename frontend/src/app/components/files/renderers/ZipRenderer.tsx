import React, { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { File, Folder, FileText, Image as ImageIcon, FileArchive } from 'lucide-react';

interface ZipRendererProps {
  src: string;
}

interface ZipEntry {
  name: string;
  dir: boolean;
  size: number;
}

export default function ZipRenderer({ src }: ZipRendererProps) {
  const [entries, setEntries] = useState<ZipEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchZip = async () => {
      try {
        setLoading(true);
        const response = await fetch(src);
        if (!response.ok) throw new Error('Network response was not ok');
        const blob = await response.blob();
        
        const zip = new JSZip();
        const loadedZip = await zip.loadAsync(blob);
        
        const filesList: ZipEntry[] = [];
        loadedZip.forEach((relativePath, zipEntry) => {
          // ignore macos specific hidden files
          if (!relativePath.startsWith('__MACOSX/')) {
            filesList.push({
              name: relativePath,
              dir: zipEntry.dir,
              // size depends on type, some versions use _data.uncompressedSize
              size: (zipEntry as any)._data ? (zipEntry as any)._data.uncompressedSize : 0
            });
          }
        });
        
        // Sort: folders first, then alphabetical
        filesList.sort((a, b) => {
          if (a.dir && !b.dir) return -1;
          if (!a.dir && b.dir) return 1;
          return a.name.localeCompare(b.name);
        });
        
        setEntries(filesList);
        setError(null);
      } catch (err) {
        console.error('Error fetching zip:', err);
        setError('Không thể mở tệp ZIP này. Tệp có thể bị hỏng hoặc có mật khẩu.');
      } finally {
        setLoading(false);
      }
    };
    fetchZip();
  }, [src]);

  const getIcon = (name: string, isDir: boolean) => {
    if (isDir) return <Folder className="text-yellow-400" size={18} />;
    const ext = name.split('.').pop()?.toLowerCase();
    if (['png', 'jpg', 'jpeg', 'gif', 'svg'].includes(ext || '')) return <ImageIcon className="text-blue-400" size={18} />;
    if (['zip', 'rar', 'tar', 'gz'].includes(ext || '')) return <FileArchive className="text-red-400" size={18} />;
    if (['txt', 'md', 'js', 'json', 'html', 'css'].includes(ext || '')) return <FileText className="text-gray-400" size={18} />;
    return <File className="text-gray-400" size={18} />;
  };

  const formatSize = (bytes: number) => {
    if (!bytes || bytes === 0) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-white w-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mr-3" />
        Đang đọc tệp ZIP...
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 bg-red-100 p-4 rounded-lg">{error}</div>;
  }

  return (
    <div className="w-full h-full max-w-3xl flex flex-col bg-[#1E1E1E] rounded-lg shadow-2xl overflow-hidden text-gray-200">
      <div className="p-4 border-b border-gray-700 bg-gray-800">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <FileArchive className="text-yellow-500" />
          Nội dung tệp nén ({entries.length} mục)
        </h3>
      </div>
      <div className="flex-1 overflow-auto p-2">
        {entries.length === 0 ? (
          <div className="text-center p-8 text-gray-500">Tệp nén rỗng</div>
        ) : (
          <ul className="space-y-1">
            {entries.map((entry, idx) => {
              const depth = entry.name.split('/').filter(Boolean).length - 1;
              return (
                <li 
                  key={idx} 
                  className="flex items-center justify-between p-2 hover:bg-gray-700/50 rounded group transition-colors"
                  style={{ paddingLeft: `${Math.max(0.5, depth * 1.5 + 0.5)}rem` }}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    {getIcon(entry.name, entry.dir)}
                    <span className="truncate text-sm opacity-90 group-hover:opacity-100 group-hover:text-white transition-colors">
                      {entry.name.split('/').filter(Boolean).pop() || entry.name}
                    </span>
                  </div>
                  {!entry.dir && (
                    <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                      {formatSize(entry.size)}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
