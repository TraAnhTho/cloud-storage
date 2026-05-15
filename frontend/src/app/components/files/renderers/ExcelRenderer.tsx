import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';

interface ExcelRendererProps {
  src: string;
}

export default function ExcelRenderer({ src }: ExcelRendererProps) {
  const [data, setData] = useState<any[][]>([]);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<string>('');
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExcel = async () => {
      try {
        setLoading(true);
        const response = await fetch(src);
        if (!response.ok) throw new Error('Network response was not ok');
        const arrayBuffer = await response.arrayBuffer();
        
        const wb = XLSX.read(arrayBuffer, { type: 'array' });
        setWorkbook(wb);
        setSheetNames(wb.SheetNames);
        
        if (wb.SheetNames.length > 0) {
          loadSheet(wb, wb.SheetNames[0]);
        }
        setError(null);
      } catch (err) {
        console.error('Error fetching excel:', err);
        setError('Không thể mở tệp Excel này.');
      } finally {
        setLoading(false);
      }
    };
    fetchExcel();
  }, [src]);

  const loadSheet = (wb: XLSX.WorkBook, sheetName: string) => {
    setActiveSheet(sheetName);
    const ws = wb.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }) as any[][];
    setData(jsonData);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-white w-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mr-3" />
        Đang xử lý tệp Excel...
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 bg-red-100 p-4 rounded-lg">{error}</div>;
  }

  return (
    <div className="w-full h-full max-w-6xl flex flex-col bg-gray-50/90 backdrop-blur-sm rounded-lg shadow-2xl overflow-hidden border border-white/20">
      {/* Tabs */}
      <div className="flex overflow-x-auto bg-gray-100 border-b border-gray-300">
        {sheetNames.map(name => (
          <button
            key={name}
            onClick={() => workbook && loadSheet(workbook, name)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-r border-gray-300 transition-colors focus:outline-none ${
              activeSheet === name 
                ? 'bg-white text-blue-600 border-b-2 border-b-blue-600' 
                : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
            {name}
          </button>
        ))}
      </div>
      
      {/* Table Content */}
      <div className="flex-1 overflow-auto p-4 bg-white relative">
        <table className="min-w-full border-collapse">
          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td 
                    key={cellIndex} 
                    className={`border border-gray-300 px-3 py-1.5 text-sm whitespace-nowrap ${
                      rowIndex === 0 ? 'bg-gray-100 font-semibold text-gray-700 top-0 sticky z-10 shadow-sm' : 'text-gray-800'
                    }`}
                  >
                    {cell !== undefined && cell !== null ? String(cell) : ''}
                  </td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
              <tr><td className="p-4 text-center text-gray-500">Sheet trống</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
