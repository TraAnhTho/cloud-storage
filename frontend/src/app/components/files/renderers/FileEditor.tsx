import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Save, Loader2, X, FileCode } from 'lucide-react';

interface FileEditorProps {
  src: string;
  fileName: string;
  onSave: (content: string) => Promise<void>;
  onCancel: () => void;
}

export default function FileEditor({ src, fileName, onSave, onCancel }: FileEditorProps) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        const response = await fetch(src);
        if (!response.ok) throw new Error('Network response was not ok');
        const text = await response.text();
        setContent(text);
      } catch (err) {
        console.error('Error fetching file content:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [src]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(content);
    } catch (err) {
      console.error('Failed to save file:', err);
    } finally {
      setSaving(false);
    }
  };

  const getLanguage = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase();
    const map: Record<string, string> = {
      js: 'javascript', ts: 'typescript', jsx: 'jsx', tsx: 'tsx',
      html: 'html', css: 'css', json: 'json', md: 'markdown',
      py: 'python', java: 'java', c: 'c', cpp: 'cpp', cs: 'csharp',
      go: 'go', rs: 'rust', php: 'php', rb: 'ruby', sh: 'bash',
      xml: 'xml', yaml: 'yaml', yml: 'yaml', sql: 'sql', 'txt': 'text'
    };
    return ext ? (map[ext] || 'text') : 'text';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white w-full gap-4 bg-[#1e1e1e] rounded-lg">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
        <p className="text-gray-400 animate-pulse">Đang chuẩn bị trình soạn thảo...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full bg-[#1e1e1e] rounded-lg overflow-hidden border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-blue-500/10 rounded">
            <FileCode size={16} className="text-blue-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">{getLanguage(fileName)}</span>
            <span className="text-sm text-gray-200 font-medium truncate max-w-[200px] md:max-w-md">{fileName}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-all"
          >
            <X size={14} />
            Hủy
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} className="group-hover:scale-110 transition-transform" />}
            Lưu thay đổi
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          defaultLanguage={getLanguage(fileName)}
          defaultValue={content}
          theme="vs-dark"
          onChange={(value) => setContent(value || '')}
          options={{
            fontSize: 14,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 16, bottom: 16 },
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            renderWhitespace: 'selection',
            cursorSmoothCaretAnimation: "on",
            smoothScrolling: true,
            lineNumbersMinChars: 3,
            glyphMargin: false,
            folding: true,
            lineDecorationsWidth: 10,
          }}
        />
      </div>
    </div>
  );
}
