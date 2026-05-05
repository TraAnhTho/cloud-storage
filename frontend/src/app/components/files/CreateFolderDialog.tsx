import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';

interface CreateFolderDialogProps {
  onClose: () => void;
  onCreate: (name: string) => void;
}

export default function CreateFolderDialog({ onClose, onCreate }: CreateFolderDialogProps) {
  const [name, setName] = useState('Thư mục mới');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) onCreate(name.trim());
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <FolderPlus size={20} className="text-[#6E88B0]" />
            <h3 className="text-lg text-gray-900">Thư mục mới</h3>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={18} className="text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Tên thư mục"
          />
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Hủy</button>
            <button type="submit" disabled={!name.trim()} className="px-4 py-2 text-sm text-white rounded-lg transition-colors disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}>Tạo</button>
          </div>
        </form>
      </div>
    </div>
  );
}