import React, { useRef, useState, useEffect } from 'react';
import { FileItem, getPreviewUrl } from '../../api/fileService';
import { X, Download, Share2, Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import FileIcon from './FileIcon';
import { formatFileSize } from '../../utils/fileUtils';
import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import "@cyntler/react-doc-viewer/dist/index.css";
import CodeRenderer from './renderers/CodeRenderer';
import ExcelRenderer from './renderers/ExcelRenderer';
import ZipRenderer from './renderers/ZipRenderer';
import FileEditor from './renderers/FileEditor';
import { useAppDispatch } from '../../hooks/useRedux';
import { saveFileContent } from '../../store/fileSlice';
import { toast } from 'sonner';
import { Edit, Save } from 'lucide-react';
interface PreviewModalProps {
  file: FileItem;
  onClose: () => void;
  onDownload?: () => void;
  onShare?: () => void;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function DocxRenderer({ src }: { src: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderDocx = async () => {
      try {
        setLoading(true);
        const { renderAsync } = await import('docx-preview');
        const response = await fetch(src);
        const blob = await response.blob();
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
          await renderAsync(blob, containerRef.current, undefined, {
            className: 'docx-content',
            inWrapper: false,
          });
        }
        setLoading(false);
      } catch (err) {
        console.error('Error rendering docx:', err);
        setError('Không thể hiển thị tệp Word này.');
        setLoading(false);
      }
    };

    renderDocx();
  }, [src]);

  return (
    <div className="w-full h-full overflow-auto bg-gray-200 p-4 flex flex-col items-center">
      {loading && (
        <div className="flex items-center justify-center h-full text-white">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mr-3" />
          Đang chuẩn bị tài liệu...
        </div>
      )}
      {error && <div className="text-red-500 bg-red-100 p-4 rounded-lg">{error}</div>}
      <div 
        ref={containerRef} 
        className="bg-white shadow-2xl max-w-[850px] w-full rounded-sm"
        style={{ minHeight: '100%' }}
      />
      <style>{`
        .docx-content { padding: 40px !important; }
        .docx-wrapper { background: transparent !important; padding: 0 !important; }
      `}</style>
    </div>
  );
}

function AudioPlayer({ src, fileName }: { src: string; fileName: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const time = Number(e.target.value);
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const vol = Number(e.target.value);
    audio.volume = vol;
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMuted) {
      audio.volume = volume || 0.8;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.currentTime + seconds, duration));
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="w-full max-w-lg mx-auto">
      <audio ref={audioRef} src={src} preload="metadata" />

      {/* Card */}
      <div
        className="rounded-3xl p-8 shadow-2xl"
        style={{
          background: 'linear-gradient(145deg, #1a1625 0%, #2d1f3d 40%, #1e2a4a 100%)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Album art placeholder */}
        <div className="relative w-48 h-48 mx-auto mb-8 rounded-2xl overflow-hidden shadow-xl">
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #b06eaf 0%, #6E88B0 50%, #ff6a88 100%)',
            }}
          >
            <div
              className={`w-24 h-24 rounded-full border-4 border-white/20 flex items-center justify-center transition-transform duration-1000 ${
                isPlaying ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '3s' }}
            >
              <div className="w-8 h-8 rounded-full bg-[#1a1625]" />
            </div>
          </div>
          {/* Glow effect */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 50% 120%, rgba(176,110,175,0.4) 0%, transparent 70%)',
            }}
          />
        </div>

        {/* File name */}
        <div className="text-center mb-6">
          <p className="text-white text-lg font-medium truncate">{fileName}</p>
          <p className="text-gray-400 text-sm mt-1">Đang phát âm thanh</p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden group cursor-pointer">
            <div
              className="absolute left-0 top-0 h-full rounded-full transition-all"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #b06eaf, #ff6a88)',
              }}
            />
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mb-6">
          <button
            onClick={() => skip(-10)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Lùi 10 giây"
          >
            <SkipBack size={22} />
          </button>
          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-all hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #b06eaf, #ff6a88)',
              boxShadow: '0 8px 25px rgba(176,110,175,0.4)',
            }}
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>
          <button
            onClick={() => skip(10)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Tiến 10 giây"
          >
            <SkipForward size={22} />
          </button>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-3 px-4">
          <button onClick={toggleMute} className="text-gray-400 hover:text-white transition-colors">
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <div className="relative flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full rounded-full bg-white/40"
              style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
            />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={handleVolume}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PreviewModal({ file, onClose, onDownload, onShare }: PreviewModalProps) {
  const isImage = file.mimeType?.startsWith('image/');
  const isVideo = file.mimeType?.startsWith('video/');
  const isAudio = file.mimeType?.startsWith('audio/');
  
  // Các định dạng văn bản được hỗ trợ bởi DocViewer
  const isDocument = file.mimeType === 'application/pdf' || 
                     file.mimeType?.includes('word') || 
                     file.mimeType?.includes('excel') || 
                     file.mimeType?.includes('spreadsheet') ||
                     file.mimeType?.includes('powerpoint') ||
                     file.mimeType?.includes('presentation') ||
                     file.mimeType?.includes('officedocument') ||
                     file.name.toLowerCase().endsWith('.pdf') ||
                     file.name.toLowerCase().endsWith('.doc') || 
                     file.name.toLowerCase().endsWith('.docx') ||
                     file.name.toLowerCase().endsWith('.xls') || 
                     file.name.toLowerCase().endsWith('.xlsx') ||
                     file.name.toLowerCase().endsWith('.ppt') || 
                     file.name.toLowerCase().endsWith('.pptx') ||
                     file.name.toLowerCase().endsWith('.txt') || 
                     file.name.toLowerCase().endsWith('.csv');

  const fileUrl = getPreviewUrl(file.id);
  const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
  const effectiveSrc = file.previewUrl || fileUrl;

  const [isEditing, setIsEditing] = useState(false);
  const dispatch = useAppDispatch();

  const editableExtensions = [
    'txt', 'md', 'js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 
    'py', 'java', 'c', 'cpp', 'cs', 'go', 'rs', 'php', 'rb', 'sh', 
    'xml', 'yaml', 'yml', 'sql', 'properties'
  ];
  const isEditable = editableExtensions.includes(fileExtension);

  const handleSaveContent = async (content: string) => {
    try {
      await dispatch(saveFileContent({ fileId: file.id, content })).unwrap();
      toast.success('Đã lưu nội dung tệp tin');
      setIsEditing(false);
    } catch (err: any) {
      toast.error(err.message || 'Không thể lưu nội dung');
    }
  };

  const isPdf = file.mimeType === 'application/pdf' || fileExtension === 'pdf';

  const isExcelLocal = fileExtension === 'xls' || fileExtension === 'xlsx' || fileExtension === 'csv';
  const isCodeLocal = editableExtensions.includes(fileExtension);
  const isZipLocal = ['zip', 'rar', 'tar', 'gz'].includes(fileExtension);


  const docs = [
    { 
      uri: file.previewUrl || fileUrl, 
      fileType: fileExtension === 'doc' ? 'docx' : fileExtension,
      fileName: file.name 
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col" onClick={onClose}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/60" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <FileIcon type="file" mimeType={file.mimeType} size={20} className="text-white" />
          <div>
            <p className="text-white text-sm">{file.name}</p>
            <p className="text-gray-400 text-xs">{formatFileSize(file.size)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditable && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-all border border-blue-500/20"
            >
              <Edit size={16} />
              Chỉnh sửa
            </button>
          )}
          {onShare && (
            <button onClick={onShare} className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
              <Share2 size={18} />
            </button>
          )}
          {onDownload && (
            <button onClick={onDownload} className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
              <Download size={18} />
            </button>
          )}
          <button onClick={onClose} className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`flex-1 flex overflow-hidden ${(!isDocument || isExcelLocal || isCodeLocal) ? 'items-center justify-center p-4' : ''}`} onClick={e => e.stopPropagation()}>
        {isImage ? (
          <img
            src={effectiveSrc}
            alt={file.name}
            className="max-w-full max-h-full object-contain shadow-2xl"
          />
        ) : isVideo ? (
          <video 
            src={effectiveSrc} 
            controls 
            className="max-w-full max-h-full outline-none rounded-lg shadow-2xl"
            autoPlay
            style={{ maxHeight: '85vh' }}
          />
        ) : isAudio ? (
          <AudioPlayer src={effectiveSrc} fileName={file.name} />
        ) : isPdf ? (
          <iframe
            src={`${effectiveSrc}#toolbar=0`}
            className="w-full h-full bg-white rounded-lg shadow-2xl"
            title={file.name}
          />
        ) : fileExtension === 'docx' ? (
          <DocxRenderer src={effectiveSrc} />
        ) : isExcelLocal ? (
          <ExcelRenderer src={effectiveSrc} />
        ) : isEditing ? (
          <FileEditor 
            src={effectiveSrc} 
            fileName={file.name} 
            onSave={handleSaveContent}
            onCancel={() => setIsEditing(false)}
          />
        ) : isCodeLocal ? (
          <CodeRenderer src={effectiveSrc} fileName={file.name} />
        ) : isZipLocal ? (
          <ZipRenderer src={effectiveSrc} />
        ) : isDocument && !isExcelLocal && !isCodeLocal ? (
          <div className="flex-1 w-full h-full bg-white flex flex-col">
            {/* Warning if on localhost */}
            {(fileUrl.includes('localhost') || fileUrl.includes('127.0.0.1')) && !file.previewUrl && (
              <div className="bg-amber-50 border-b border-amber-200 p-2 text-amber-800 text-xs text-center font-medium">
                Lưu ý: Xem trước tệp Office yêu cầu địa chỉ IP công khai. Trên localhost, vui lòng tải xuống để xem.
              </div>
            )}
            <iframe
              src={`https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(file.previewUrl || (window.location.origin + fileUrl))}`}
              className="w-full h-full border-none"
              title={file.name}
              frameBorder="0"
            />
          </div>
        ) : (
          <div className="bg-gray-900 rounded-xl p-12 text-center">
            <FileIcon type="file" mimeType={file.mimeType} size={64} className="mx-auto mb-4 text-gray-400" />
            <p className="text-gray-300 text-lg">{file.name}</p>
            <p className="text-gray-500 text-sm mt-2">Không hỗ trợ xem trước loại tệp này trên web.</p>
            <button onClick={onDownload} className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Tải xuống để xem
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
