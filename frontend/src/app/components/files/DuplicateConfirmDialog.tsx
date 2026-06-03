import React from 'react';
import { AlertTriangle, Upload, X, FileWarning } from 'lucide-react';

interface DuplicateFile {
  file: File;
  existingName: string;
}

interface DuplicateConfirmDialogProps {
  duplicates: DuplicateFile[];
  nonDuplicates: File[];
  onConfirm: (files: File[]) => void; // files to actually upload
  onCancel: () => void;
}

export default function DuplicateConfirmDialog({
  duplicates,
  nonDuplicates,
  onConfirm,
  onCancel,
}: DuplicateConfirmDialogProps) {
  const [selected, setSelected] = React.useState<Set<string>>(
    new Set(duplicates.map(d => d.file.name))
  );

  const toggle = (name: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const handleUpload = () => {
    const overwrite = duplicates.filter(d => selected.has(d.file.name)).map(d => d.file);
    onConfirm([...nonDuplicates, ...overwrite]);
  };

  const handleSkipAll = () => {
    onConfirm(nonDuplicates);
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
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
          />
          <div className="relative flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-md" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
              <FileWarning size={22} className="text-white" />
            </div>
            <div>
              <h3 className="text-[#2d2a35] font-semibold text-base">File bị trùng</h3>
              <p className="text-xs text-[#2d2a35]/60 mt-0.5">
                {duplicates.length} file đã tồn tại trong Drive của bạn
              </p>
            </div>
            <button onClick={onCancel} className="ml-auto p-1.5 hover:bg-black/5 rounded-full transition-colors">
              <X size={16} className="text-[#2d2a35]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-2 max-h-60 overflow-y-auto">
          <p className="text-xs text-[#717182] mb-3">Chọn file muốn tiếp tục tải lên (bỏ chọn = bỏ qua):</p>
          {duplicates.map(d => (
            <label
              key={d.file.name}
              className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all hover:border-amber-300"
              style={{
                borderColor: selected.has(d.file.name) ? '#f59e0b' : '#e5e7eb',
                background: selected.has(d.file.name) ? '#fefce8' : '#faf6f2',
              }}
            >
              <input
                type="checkbox"
                checked={selected.has(d.file.name)}
                onChange={() => toggle(d.file.name)}
                className="accent-amber-500 w-4 h-4 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#2d2a35] truncate font-medium">{d.file.name}</p>
                <p className="text-xs text-amber-600 mt-0.5 flex items-center gap-1">
                  <AlertTriangle size={11} />
                  Đã tồn tại trong Drive
                </p>
              </div>
            </label>
          ))}
        </div>

        {nonDuplicates.length > 0 && (
          <div className="px-6 pb-2">
            <p className="text-xs text-[#717182] flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-green-100 text-green-600 text-[10px] font-bold">
                {nonDuplicates.length}
              </span>
              file mới sẽ được tải lên bình thường
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 pb-6 pt-4 flex gap-2">
          <button
            onClick={handleSkipAll}
            className="flex-1 py-2.5 rounded-xl text-sm border border-[#6E88B0]/20 text-[#717182] hover:bg-[#faf6f2] transition-all"
          >
            Bỏ qua tất cả trùng
          </button>
          <button
            onClick={handleUpload}
            disabled={selected.size === 0 && nonDuplicates.length === 0}
            className="flex-1 py-2.5 rounded-xl text-white text-sm transition-all hover:opacity-90 disabled:opacity-40 shadow-sm"
            style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 100%)' }}
          >
            <span className="flex items-center justify-center gap-2">
              <Upload size={15} />
              Tải lên ({selected.size + nonDuplicates.length} file)
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
