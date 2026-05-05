import React, { useState, useRef } from 'react';
import { Wrench, Archive, ImageOff, Upload, CheckCircle, X, FileArchive, Loader2, Sparkles, Zap, Shield } from 'lucide-react';
import { toast } from 'sonner';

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
  const [files, setFiles] = useState<File[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      setDone(false);
      setProgress(0);
    }
  };

  const handleCompress = async () => {
    if (files.length === 0) return;
    setIsCompressing(true);
    setProgress(0);
    for (let i = 0; i <= 100; i += 5) {
      await new Promise(r => setTimeout(r, 60));
      setProgress(i);
    }
    setIsCompressing(false);
    setDone(true);
    toast.success('Nén file thành công! (demo)');
  };

  const totalSize = files.reduce((a, f) => a + f.size, 0);
  const formatSize = (b: number) => {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#6E88B0]/10 overflow-hidden">
      <div className="p-5 border-b border-[#6E88B0]/10" style={{ background: 'linear-gradient(135deg, #f2e0d0 0%, #dce5f0 100%)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/60 flex items-center justify-center">
            <FileArchive size={22} className="text-[#6E88B0]" />
          </div>
          <div>
            <h3 className="text-[#2d2a35]">Nén file</h3>
            <p className="text-xs text-[#717182]">Nén nhiều tệp thành file .zip</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <input ref={inputRef} type="file" multiple className="hidden" onChange={handleFiles} />

        <button
          onClick={() => inputRef.current?.click()}
          className="w-full border-2 border-dashed border-[#6E88B0]/20 rounded-xl p-6 text-center hover:border-[#6E88B0]/40 hover:bg-[#f2e0d0]/20 transition-all"
        >
          <Upload size={24} className="mx-auto mb-2 text-[#6E88B0]" />
          <p className="text-sm text-[#717182]">Chọn tệp để nén</p>
        </button>

        {files.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-[#717182]">
              <span>{files.length} tệp đã chọn</span>
              <span>{formatSize(totalSize)}</span>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {files.map((f, i) => (
                <div key={i} className="flex items-center justify-between text-xs bg-[#faf6f2] rounded-lg px-3 py-1.5">
                  <span className="truncate flex-1 text-[#2d2a35]">{f.name}</span>
                  <button onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))} className="ml-2 text-[#717182] hover:text-red-500">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>

            {isCompressing && (
              <div className="space-y-1">
                <div className="h-2 bg-[#f2e0d0] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-200" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #f2e0d0, #6E88B0)' }} />
                </div>
                <p className="text-xs text-[#717182] text-center">{progress}%</p>
              </div>
            )}

            {done ? (
              <div className="flex items-center justify-center gap-2 py-2 text-sm text-green-600">
                <CheckCircle size={16} /> Hoàn tất!
              </div>
            ) : (
              <button
                onClick={handleCompress}
                disabled={isCompressing || files.length === 0}
                className="w-full py-2.5 rounded-xl text-white text-sm transition-all disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
              >
                {isCompressing ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Đang nén...</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><Archive size={16} /> Nén thành .zip</span>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function RemoveLogoCard() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f && f.type.startsWith('image/')) {
      setFile(f);
      setDone(false);
      setProgress(0);
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(f);
    } else {
      toast.error('Vui lòng chọn file ảnh');
    }
  };

  const handleRemove = async () => {
    if (!file) return;
    setIsProcessing(true);
    setProgress(0);
    for (let i = 0; i <= 100; i += 4) {
      await new Promise(r => setTimeout(r, 50));
      setProgress(i);
    }
    setIsProcessing(false);
    setDone(true);
    toast.success('Đã xóa logo thành công! (demo)');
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
            <p className="text-xs text-[#717182]">Xóa watermark/logo khỏi ảnh</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

        {!preview ? (
          <button
            onClick={() => inputRef.current?.click()}
            className="w-full border-2 border-dashed border-[#6E88B0]/20 rounded-xl p-6 text-center hover:border-[#6E88B0]/40 hover:bg-[#f2e0d0]/20 transition-all"
          >
            <Upload size={24} className="mx-auto mb-2 text-[#6E88B0]" />
            <p className="text-sm text-[#717182]">Chọn ảnh có logo cần xóa</p>
          </button>
        ) : (
          <div className="space-y-3">
            <div className="relative rounded-xl overflow-hidden border border-[#6E88B0]/10">
              <img src={preview} alt="Preview" className="w-full h-40 object-cover" />
              <button
                onClick={() => { setFile(null); setPreview(null); setDone(false); }}
                className="absolute top-2 right-2 p-1 bg-white/80 rounded-full hover:bg-white"
              >
                <X size={14} className="text-[#2d2a35]" />
              </button>
              {done && (
                <div className="absolute inset-0 bg-green-500/10 flex items-center justify-center">
                  <div className="bg-white rounded-full p-2">
                    <CheckCircle size={24} className="text-green-500" />
                  </div>
                </div>
              )}
            </div>

            <p className="text-xs text-[#717182] truncate">{file?.name}</p>

            {isProcessing && (
              <div className="space-y-1">
                <div className="h-2 bg-[#f2e0d0] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-200" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #6E88B0, #f2e0d0)' }} />
                </div>
                <p className="text-xs text-[#717182] text-center">{progress}%</p>
              </div>
            )}

            {!done && (
              <button
                onClick={handleRemove}
                disabled={isProcessing}
                className="w-full py-2.5 rounded-xl text-white text-sm transition-all disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Đang xử lý...</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><ImageOff size={16} /> Xóa logo</span>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
