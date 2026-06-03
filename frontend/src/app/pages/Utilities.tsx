import React, { useState, useRef } from 'react';
import { Wrench, Archive, ImageOff, Upload, CheckCircle, X, FileArchive, Loader2, Sparkles, Zap, Shield, Brain, Cloud } from 'lucide-react';
import { toast } from 'sonner';
import { removeWatermark, smartCompressFile, processAndCompressFile, uploadFiles, getFiles, deleteFile, createFolder, CompressionResult, FileItem } from '../api/fileService';

export default function Utilities() {
  return (
    <div className="flex-1 p-6 overflow-auto" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
      {/* Eye-catching hero banner */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 sm:p-8 mb-8 shadow-lg"
        style={{
          background:
            'linear-gradient(120deg, #a8c9e8 0%, #c9a9d9 40%, #f2c5c5 70%, #f2e0d0 100%)',
        }}
      >
        <div
          className="absolute -top-20 -right-10 w-72 h-72 rounded-full blur-3xl opacity-50"
          style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full blur-3xl opacity-40"
          style={{ background: 'radial-gradient(circle, #6E88B0 0%, transparent 70%)' }}
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 backdrop-blur-sm text-[#2d2a35] text-xs mb-3">
              <Sparkles size={12} className="text-[#6E88B0]" />
              <span>Bộ công cụ AI mạnh mẽ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl text-[#2d2a35] tracking-tight leading-tight flex items-center gap-2">
              <Wrench size={28} className="text-[#2d2a35]" />
              Tiện ích
            </h1>
            <p className="text-sm text-[#2d2a35]/80 mt-2 max-w-lg">
              Xử lý tệp nhanh chóng — nén nhiều tệp thành .zip, xoá logo/watermark khỏi ảnh chỉ trong vài giây.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 backdrop-blur-sm text-xs text-[#2d2a35]">
                <Zap size={12} className="text-amber-500" /> Xử lý nhanh
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 backdrop-blur-sm text-xs text-[#2d2a35]">
                <Shield size={12} className="text-emerald-600" /> Bảo mật riêng tư
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 backdrop-blur-sm text-xs text-[#2d2a35]">
                <Sparkles size={12} className="text-[#6E88B0]" /> Miễn phí
              </span>
            </div>
          </div>

          <div className="hidden sm:flex shrink-0 items-center justify-center">
            <div className="relative">
              <div
                className="w-28 h-28 rounded-3xl flex items-center justify-center shadow-xl rotate-6"
                style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f2e0d0 100%)' }}
              >
                <FileArchive size={44} className="text-[#6E88B0]" strokeWidth={1.5} />
              </div>
              <div
                className="absolute -bottom-3 -left-5 w-16 h-16 rounded-2xl shadow-lg -rotate-12 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #b06eaf, #c98dc5)' }}
              >
                <ImageOff size={22} className="text-white" />
              </div>
              <div
                className="absolute -top-4 -left-3 w-10 h-10 rounded-xl shadow-md rotate-12 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #ff9a8b, #ff6a88)' }}
              >
                <Sparkles size={16} className="text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <CompressCard />
        <RemoveLogoCard />
      </div>
    </div>
  );
}

function CompressCard() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const formatSize = (b: number) => {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    if (b < 1073741824) return (b / 1048576).toFixed(1) + ' MB';
    return (b / 1073741824).toFixed(2) + ' GB';
  };

  const getFileIcon = (file: File) => {
    const type = file.type;
    if (type.startsWith('image/')) return '🖼️';
    if (type.startsWith('video/')) return '🎬';
    if (type.startsWith('audio/')) return '🎵';
    if (type.includes('pdf')) return '📄';
    if (type.includes('document') || type.includes('word')) return '📝';
    if (type.includes('spreadsheet') || type.includes('excel')) return '📊';
    if (type.includes('presentation') || type.includes('powerpoint')) return '📽️';
    if (type.includes('zip') || type.includes('rar') || type.includes('7z')) return '📦';
    return '📎';
  };

  const handleFile = (f: File) => {
    setFile(f);
    setResult(null);
    setError(null);
    setProgress(0);

    // Tạo preview cho ảnh
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const handleCompress = async () => {
    if (!file) return;
    setIsCompressing(true);
    setProgress(0);
    setError(null);

    // Simulate progress vì fetch API không có upload progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 15;
      });
    }, 300);

    try {
      const compressionResult = await smartCompressFile(file);
      setProgress(100);
      setResult(compressionResult);
      
      if (compressionResult.alreadyCompressed) {
        toast.info('File đã được nén sẵn, không thể nén thêm.');
      } else {
        toast.success(`Nén thành công! Giảm ${compressionResult.compressionRatio}% kích thước.`);
      }
    } catch (err: any) {
      console.error('Compression error:', err);
      setError(err?.message || 'Lỗi khi nén file. Vui lòng thử lại.');
      toast.error('Nén file thất bại!');
    } finally {
      clearInterval(progressInterval);
      setIsCompressing(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = result.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const handleDuplicateConfirm = async () => {
    if (!pendingSaveFile) return;
    const { file: existingFile, result: compResult } = pendingSaveFile;
    setShowDuplicateDialog(false);
    setPendingSaveFile(null);
    setIsCompressing(true);
    try {
      // Xóa file cũ trước, rồi upload file mới (thay thế)
      await deleteFile(existingFile.id);
      const fileToUpload = new File([compResult.blob], compResult.fileName, { type: compResult.mimeType });
      await uploadFiles([fileToUpload]);
      toast.success('Đã thay thế file cũ trong Drive!');
    } catch (err: any) {
      console.error('Replace file error:', err);
      toast.error(err.message || 'Thay thế file thất bại');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSaveToDrive = async () => {
    if (!result) return;
    setIsCompressing(true);
    try {
      // Lấy danh sách file trong thư mục gốc
      const rootFiles = await getFiles();

      // Kiểm tra trùng tên trong thư mục gốc
      const duplicateFile = rootFiles.find(
        f => f.type === 'file' && f.name.toLowerCase() === result.fileName.toLowerCase() && !f.parentId
      );

      if (duplicateFile) {
        // Phát hiện trùng → hiện dialog hỏi người dùng
        setIsCompressing(false);
        setPendingSaveFile({ file: duplicateFile, result });
        setShowDuplicateDialog(true);
        return;
      }

      // Không trùng → upload thẳng vào thư mục gốc
      const fileToUpload = new File([result.blob], result.fileName, { type: result.mimeType });
      await uploadFiles([fileToUpload]);
      toast.success('Đã lưu thành công vào Drive!');
    } catch (err: any) {
      console.error('Save to drive error:', err);
      toast.error(err.message || 'Lưu vào Drive thất bại');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setProgress(0);
  };

  const getDetailLevelColor = (level: string) => {
    switch (level) {
      case 'HIGH': return '#22c55e';
      case 'MEDIUM': return '#f59e0b';
      case 'LOW': return '#6E88B0';
      default: return '#717182';
    }
  };

  const getDetailLevelText = (level: string) => {
    switch (level) {
      case 'HIGH': return 'Cao';
      case 'MEDIUM': return 'Trung bình';
      case 'LOW': return 'Thấp';
      default: return level;
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 80) return '#22c55e';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#6E88B0]/10 overflow-hidden">
      <div className="p-5 border-b border-[#6E88B0]/10" style={{ background: 'linear-gradient(135deg, #f2e0d0 0%, #dce5f0 100%)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/60 flex items-center justify-center">
            <FileArchive size={22} className="text-[#6E88B0]" />
          </div>
          <div>
            <h3 className="text-[#2d2a35] flex items-center gap-2">
              Nén file thông minh
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#6E88B0]/10 text-[#6E88B0] font-normal">AI</span>
            </h3>
            <p className="text-xs text-[#717182]">AI phân tích nội dung & nén tối ưu mọi loại file</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <input ref={inputRef} type="file" className="hidden" onChange={handleInputChange} />

        {!file ? (
          <button
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`w-full border-2 border-dashed rounded-xl p-6 text-center transition-all ${
              dragOver
                ? 'border-[#6E88B0] bg-[#6E88B0]/5 scale-[1.02]'
                : 'border-[#6E88B0]/20 hover:border-[#6E88B0]/40 hover:bg-[#f2e0d0]/20'
            }`}
          >
            <Upload size={24} className="mx-auto mb-2 text-[#6E88B0]" />
            <p className="text-sm text-[#717182]">Kéo thả hoặc chọn file để nén</p>
            <p className="text-[10px] text-[#717182]/60 mt-1">Hỗ trợ mọi loại file: ảnh, PDF, video, tài liệu...</p>
          </button>
        ) : (
          <div className="space-y-3">
            {/* File info + preview */}
            <div className="flex items-start gap-3 bg-[#faf6f2] rounded-xl p-3">
              {preview ? (
                <img src={preview} alt="Preview" className="w-14 h-14 rounded-lg object-cover border border-[#6E88B0]/10 shrink-0" />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-white flex items-center justify-center text-2xl shrink-0 border border-[#6E88B0]/10">
                  {getFileIcon(file)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#2d2a35] truncate font-medium">{file.name}</p>
                <p className="text-xs text-[#717182]">{formatSize(file.size)}</p>
                <p className="text-[10px] text-[#717182]/60">{file.type || 'unknown'}</p>
              </div>
              <button onClick={handleReset} className="p-1 text-[#717182] hover:text-red-500 shrink-0">
                <X size={14} />
              </button>
            </div>

            {/* AI Analysis Result (sau khi nén xong) */}
            {result && result.imageAnalysis && (
              <div className="bg-gradient-to-r from-[#f0e8f4] to-[#e8eef6] rounded-xl p-3 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs text-[#6E88B0]">
                  <Brain size={13} />
                  <span className="font-medium">Phân tích AI</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {/* Quality Score */}
                  <div className="bg-white/60 rounded-lg p-2 text-center">
                    <div className="text-[10px] text-[#717182] mb-1">Chất lượng</div>
                    <div className="text-lg font-bold" style={{ color: getQualityColor(result.imageAnalysis.qualityScore) }}>
                      {result.imageAnalysis.qualityScore}
                    </div>
                    <div className="w-full h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${result.imageAnalysis.qualityScore}%`,
                          background: getQualityColor(result.imageAnalysis.qualityScore),
                        }}
                      />
                    </div>
                  </div>

                  {/* Detail Level */}
                  <div className="bg-white/60 rounded-lg p-2 text-center">
                    <div className="text-[10px] text-[#717182] mb-1">Chi tiết</div>
                    <div className="text-sm font-bold" style={{ color: getDetailLevelColor(result.imageAnalysis.detailLevel) }}>
                      {getDetailLevelText(result.imageAnalysis.detailLevel)}
                    </div>
                    <div className="text-[10px] text-[#717182] mt-1">{result.imageAnalysis.resolution}</div>
                  </div>

                  {/* Transparency */}
                  <div className="bg-white/60 rounded-lg p-2 text-center">
                    <div className="text-[10px] text-[#717182] mb-1">Trong suốt</div>
                    <div className="text-sm font-bold text-[#2d2a35]">
                      {result.imageAnalysis.hasTransparency ? '✓ Có' : '✗ Không'}
                    </div>
                    <div className="text-[10px] text-[#717182] mt-1">{result.imageAnalysis.colorDepth}bit</div>
                  </div>
                </div>

                {/* AI Suggestion */}
                <div className="text-[11px] text-[#2d2a35]/80 bg-white/40 rounded-lg p-2 leading-relaxed">
                  <Sparkles size={11} className="inline mr-1 text-[#6E88B0]" />
                  {result.imageAnalysis.suggestion}
                </div>
              </div>
            )}

            {/* Compression Result */}
            {result && !result.alreadyCompressed && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-green-600 flex items-center gap-1">
                    <CheckCircle size={13} />
                    Nén thành công!
                  </span>
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                    style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
                  >
                    -{result.compressionRatio}%
                  </span>
                </div>

                {/* Size comparison bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-[#717182]">
                    <span>Gốc: {formatSize(result.originalSize)}</span>
                    <span>Sau nén: {formatSize(result.compressedSize)}</span>
                  </div>
                  <div className="flex gap-1 h-3 rounded-full overflow-hidden bg-gray-100">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(5, (result.compressedSize / result.originalSize) * 100)}%`,
                        background: 'linear-gradient(90deg, #22c55e, #4ade80)',
                      }}
                    />
                    <div
                      className="h-full rounded-full opacity-20"
                      style={{
                        width: `${Math.max(5, result.compressionRatio)}%`,
                        background: '#ef4444',
                      }}
                    />
                  </div>
                </div>

                {/* AI Strategy */}
                <div className="text-[10px] text-[#717182] flex items-start gap-1">
                  <Zap size={10} className="text-amber-500 mt-0.5 shrink-0" />
                  <span>{result.aiStrategy}</span>
                </div>
              </div>
            )}

            {/* Already compressed warning */}
            {result && result.alreadyCompressed && (
              <div className="bg-amber-50 rounded-xl p-3 text-center space-y-1">
                <div className="text-sm text-amber-600 flex items-center justify-center gap-1.5">
                  <Archive size={14} />
                  File đã nén sẵn
                </div>
                <p className="text-[11px] text-amber-500">{result.aiStrategy}</p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
                {error}
              </div>
            )}

            {/* Progress bar */}
            {isCompressing && (
              <div className="space-y-1">
                <div className="h-2 bg-[#f2e0d0] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #f2e0d0, #6E88B0)' }}
                  />
                </div>
                <p className="text-xs text-[#717182] text-center flex items-center justify-center gap-1.5">
                  <Brain size={12} className="animate-pulse text-[#6E88B0]" />
                  {progress < 50 ? 'Đang tải lên...' : progress < 90 ? 'AI đang phân tích & nén...' : 'Hoàn tất...'}
                  {' '}{Math.round(progress)}%
                </p>
              </div>
            )}

            {/* Action buttons */}
            {result ? (
              <div className="flex gap-2">
                {!result.alreadyCompressed && (
                  <button
                    onClick={handleDownload}
                    className="flex-1 py-2.5 rounded-xl text-[#2d2a35] text-sm transition-all border border-[#6E88B0]/20 hover:bg-[#faf6f2]"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Upload size={16} className="rotate-180 text-[#6E88B0]" /> Tải xuống
                    </span>
                  </button>
                )}
                {!result.alreadyCompressed && (
                  <button
                    onClick={handleSaveToDrive}
                    disabled={isCompressing}
                    className="flex-1 py-2.5 rounded-xl text-white text-sm transition-all hover:opacity-90 disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 100%)' }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      {isCompressing ? <Loader2 size={16} className="animate-spin" /> : <Cloud size={16} />} Lưu vào Drive
                    </span>
                  </button>
                )}
                {result.alreadyCompressed && (
                  <button
                    onClick={handleReset}
                    className="px-4 py-2.5 rounded-xl text-sm border border-[#6E88B0]/20 text-[#717182] hover:bg-[#faf6f2] transition-all w-full"
                  >
                    Nén file khác
                  </button>
                )}
              </div>
            ) : !error ? (
              <button
                onClick={handleCompress}
                disabled={isCompressing}
                className="w-full py-2.5 rounded-xl text-white text-sm transition-all disabled:opacity-50 hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
              >
                {isCompressing ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> AI đang nén...</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><Sparkles size={16} /> Nén thông minh bằng AI</span>
                )}
              </button>
            ) : (
              <button
                onClick={handleReset}
                className="w-full py-2.5 rounded-xl text-sm border border-[#6E88B0]/20 text-[#717182] hover:bg-[#faf6f2] transition-all"
              >
                Thử lại
              </button>
            )}
          </div>
        )}
      {showDuplicateDialog && pendingSaveFile && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => { setShowDuplicateDialog(false); setPendingSaveFile(null); }}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-[#6E88B0]/10"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="px-6 py-5 relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde8c8 100%)' }}
            >
              <div
                className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-40"
                style={{ background: 'radial-gradient(circle, #fbbf24 0%, transparent 70%)' }}
              ></div>
              <div className="relative flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-md bg-gradient-to-br from-amber-500 to-amber-600">
                  <Cloud size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-[#2d2a35] font-semibold text-base">File đã tồn tại</h3>
                  <p className="text-xs text-[#2d2a35]/60 mt-0.5">
                    Trùng tên tệp trong Drive của bạn
                  </p>
                </div>
                <button
                  onClick={() => { setShowDuplicateDialog(false); setPendingSaveFile(null); }}
                  className="ml-auto p-1.5 hover:bg-black/5 rounded-full transition-colors"
                >
                  <X size={16} className="text-[#2d2a35]" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="px-6 py-5 space-y-3">
              <p className="text-sm text-[#717182] leading-relaxed">
                Tệp <span className="font-semibold text-[#2d2a35]">"{pendingSaveFile.result.fileName}"</span> đã tồn tại trong Drive.
                Bạn có muốn <span className="font-semibold text-amber-600">thay thế</span> file cũ bằng file mới không?
              </p>
              <div className="bg-[#faf6f2] rounded-xl p-3 text-xs text-[#717182] space-y-1">
                <div>• File mới: <span className="font-medium text-[#2d2a35]">{formatSize(pendingSaveFile.result.compressedSize)}</span></div>
                <div>• File cũ sẽ bị xóa: <span className="font-medium text-[#2d2a35]">{formatSize(pendingSaveFile.file.size)}</span></div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-6 pt-2 flex flex-col gap-2">
              <div className="flex gap-2">
                <button
                  onClick={handleDuplicateConfirm}
                  className="flex-1 py-2.5 rounded-xl text-white text-sm font-medium hover:opacity-90 shadow-sm transition-all bg-gradient-to-r from-amber-500 to-amber-600"
                >
                  Thay thế
                </button>
              </div>
              <button
                onClick={() => { setShowDuplicateDialog(false); setPendingSaveFile(null); }}
                className="w-full py-2.5 rounded-xl text-sm border border-[#6E88B0]/20 text-[#717182] hover:bg-[#faf6f2] transition-all"
              >
                Hủy bỏ
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

function RemoveLogoCard() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [resultPreview, setResultPreview] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f && (f.type.startsWith('image/') || f.type.startsWith('video/'))) {
      setFile(f);
      setDone(false);
      setProgress(0);
      setResultPreview(null);
      setResult(null);
      setError(null);
      if (f.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result as string);
        reader.readAsDataURL(f);
      } else {
        setPreview('video');
      }
    } else {
      toast.error('Vui lòng chọn file ảnh hoặc video');
    }
  };

  const handleRemove = async () => {
    if (!file) return;
    setIsProcessing(true);
    setProgress(0);
    setError(null);
    try {
      const blob = await removeWatermark(file, (p) => setProgress(p));
      setResult(blob);
      // Create preview URL for the result
      const url = URL.createObjectURL(blob);
      setResultPreview(url);
      setDone(true);
      toast.success('Đã xóa logo thành công!');
    } catch (err: any) {
      console.error('Remove watermark error:', err);
      setError(err?.response?.data?.message || err?.message || 'Lỗi khi xử lý. Vui lòng kiểm tra AI service trên Colab.');
      toast.error('Xóa logo thất bại!');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!result || !file) return;
    const url = URL.createObjectURL(result);
    const link = document.createElement('a');
    link.href = url;
    link.download = `no-watermark_${file.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResultPreview(null);
    setResult(null);
    setDone(false);
    setProgress(0);
    setError(null);
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#6E88B0]/10 overflow-hidden">
      <div className="p-5 border-b border-[#6E88B0]/10" style={{ background: 'linear-gradient(135deg, #dce5f0 0%, #f2e0d0 100%)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/60 flex items-center justify-center">
            <ImageOff size={22} className="text-[#6E88B0]" />
          </div>
          <div>
            <h3 className="text-[#2d2a35]">Xóa logo</h3>
            <p className="text-xs text-[#717182]">Xóa watermark/logo khỏi ảnh & video bằng AI</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <input ref={inputRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFile} />

        {!preview ? (
          <button
            onClick={() => inputRef.current?.click()}
            className="w-full border-2 border-dashed border-[#6E88B0]/20 rounded-xl p-6 text-center hover:border-[#6E88B0]/40 hover:bg-[#f2e0d0]/20 transition-all"
          >
            <Upload size={24} className="mx-auto mb-2 text-[#6E88B0]" />
            <p className="text-sm text-[#717182]">Chọn ảnh hoặc video có logo cần xóa</p>
          </button>
        ) : (
          <div className="space-y-3">
            {/* Before / After comparison */}
            <div className="grid grid-cols-1 gap-2">
              <div className="relative rounded-xl overflow-hidden border border-[#6E88B0]/10">
                <div className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-black/50 text-white text-xs">
                  Gốc
                </div>
                {preview === 'video' ? (
                  <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
                    <span className="text-sm text-[#717182]">🎬 {file?.name}</span>
                  </div>
                ) : (
                  <img src={preview} alt="Original" className="w-full h-32 object-cover" />
                )}
                <button
                  onClick={handleReset}
                  className="absolute top-2 right-2 p-1 bg-white/80 rounded-full hover:bg-white z-10"
                >
                  <X size={14} className="text-[#2d2a35]" />
                </button>
              </div>

              {resultPreview && (
                <div className="relative rounded-xl overflow-hidden border border-green-300/40">
                  <div className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-green-600/80 text-white text-xs">
                    Kết quả
                  </div>
                  {file?.type.startsWith('video/') ? (
                    <video src={resultPreview} controls className="w-full h-32 object-cover" />
                  ) : (
                    <img src={resultPreview} alt="Result" className="w-full h-32 object-cover" />
                  )}
                </div>
              )}
            </div>

            <p className="text-xs text-[#717182] truncate">{file?.name}</p>

            {error && (
              <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600">
                {error}
              </div>
            )}

            {isProcessing && (
              <div className="space-y-1">
                <div className="h-2 bg-[#f2e0d0] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-200" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #6E88B0, #f2e0d0)' }} />
                </div>
                <p className="text-xs text-[#717182] text-center">
                  {progress < 100 ? `Đang tải lên... ${progress}%` : 'AI đang xử lý...'}
                </p>
              </div>
            )}

            {done ? (
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2 py-1 text-sm text-green-600">
                  <CheckCircle size={16} /> Hoàn tất!
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleDownload}
                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-medium transition-all hover:opacity-90 shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)' }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Upload size={16} className="rotate-180" /> Tải xuống
                    </span>
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex-1 py-2.5 rounded-xl text-sm border border-[#6E88B0]/20 text-[#717182] hover:bg-[#faf6f2] transition-all"
                  >
                    Làm lại
                  </button>
                </div>
              </div>
            ) : !error && (
              <button
                onClick={handleRemove}
                disabled={isProcessing}
                className="w-full py-2.5 rounded-xl text-white text-sm transition-all disabled:opacity-50 hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Đang xử lý...</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><ImageOff size={16} /> Xóa logo bằng AI</span>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
