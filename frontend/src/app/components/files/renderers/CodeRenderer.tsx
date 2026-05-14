import React, { useEffect, useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeRendererProps {
  src: string;
  fileName: string;
}

export default function CodeRenderer({ src, fileName }: CodeRendererProps) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        const response = await fetch(src);
        if (!response.ok) throw new Error('Network response was not ok');
        const text = await response.text();
        setContent(text);
        setError(null);
      } catch (err) {
        console.error('Error fetching text/code:', err);
        setError('Không thể tải nội dung tệp này.');
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [src]);

  const getLanguage = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase();
    const map: Record<string, string> = {
      js: 'javascript', ts: 'typescript', jsx: 'jsx', tsx: 'tsx',
      html: 'html', css: 'css', json: 'json', md: 'markdown',
      py: 'python', java: 'java', c: 'c', cpp: 'cpp', cs: 'csharp',
      go: 'go', rs: 'rust', php: 'php', rb: 'ruby', sh: 'bash',
      xml: 'xml', yaml: 'yaml', yml: 'yaml', sql: 'sql',
      properties: 'properties', xml: 'xml', txt: 'text', csv: 'csv'
    };
    return ext ? (map[ext] || 'text') : 'text';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-white w-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mr-3" />
        Đang tải nội dung...
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 bg-red-100 p-4 rounded-lg">{error}</div>;
  }

  return (
    <div className="w-full h-full max-w-5xl overflow-auto bg-[#1E1E1E] rounded-lg shadow-2xl p-4 text-left">
      <SyntaxHighlighter
        language={getLanguage(fileName)}
        style={vscDarkPlus}
        customStyle={{ margin: 0, background: 'transparent', fontSize: '14px' }}
        showLineNumbers={true}
      >
        {content}
      </SyntaxHighlighter>
    </div>
  );
}
