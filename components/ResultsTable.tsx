import React, { useState } from 'react';
import { Download, FileSpreadsheet, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProcessedPage } from '../types';
import { generateExcel, combinePagesToSingleSheet } from '../services/excelService';

interface ResultsTableProps {
  pages: ProcessedPage[];
  fileName: string;
  onReset: () => void;
}

const ResultsTable: React.FC<ResultsTableProps> = ({ pages, fileName, onReset }) => {
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const activePage = pages[activePageIdx];
  
  // Flatten all data for "Show All" view
  const allData = combinePagesToSingleSheet(pages.map(p => p.rows));
  const displayData = showAll ? allData : activePage.rows;

  const handleExport = () => {
    // Always export all data
    const fullDataset = combinePagesToSingleSheet(pages.map(p => p.rows));
    generateExcel(fullDataset, fileName);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[calc(100vh-12rem)]">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50 rounded-t-xl">
        <div className="flex items-center space-x-4">
          <div className="flex items-center bg-white border border-slate-300 rounded-lg p-1">
             <button 
               onClick={() => setShowAll(false)}
               className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${!showAll ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
             >
               By Page
             </button>
             <button 
               onClick={() => setShowAll(true)}
               className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${showAll ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
             >
               All Data
             </button>
          </div>
          
          {!showAll && pages.length > 1 && (
            <div className="flex items-center space-x-2 text-sm text-slate-600">
              <button 
                onClick={() => setActivePageIdx(Math.max(0, activePageIdx - 1))}
                disabled={activePageIdx === 0}
                className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span>Page {activePageIdx + 1} of {pages.length}</span>
              <button 
                onClick={() => setActivePageIdx(Math.min(pages.length - 1, activePageIdx + 1))}
                disabled={activePageIdx === pages.length - 1}
                className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={onReset}
            className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            New File
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 shadow-sm transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Split View Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Image Preview (Only visible in 'By Page' mode) */}
        {!showAll && (
          <div className="w-1/3 bg-slate-100 border-r border-slate-200 p-4 overflow-auto flex items-start justify-center">
             {activePage.imageUrl ? (
               <img 
                 src={activePage.imageUrl} 
                 alt={`Page ${activePage.pageNumber}`} 
                 className="max-w-full h-auto shadow-md border border-slate-300"
               />
             ) : (
               <div className="text-slate-400 text-sm italic mt-10">No image preview available</div>
             )}
          </div>
        )}

        {/* Right: Data Table */}
        <div className={`flex-1 overflow-auto bg-white relative ${showAll ? 'w-full' : 'w-2/3'}`}>
          {displayData.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-full text-slate-400">
               <p>No data extracted for this view.</p>
             </div>
          ) : (
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-4 py-3 w-12 border-b border-r border-slate-200 bg-slate-100">#</th>
                  {displayData[0]?.map((_, colIndex) => (
                    <th key={colIndex} className="px-6 py-3 border-b border-slate-200 min-w-[150px]">
                      Col {String.fromCharCode(65 + (colIndex % 26))}{Math.floor(colIndex/26) || ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayData.map((row, rowIndex) => (
                  <tr key={rowIndex} className="bg-white border-b border-slate-100 hover:bg-blue-50 transition-colors">
                    <td className="px-4 py-2 border-r border-slate-100 bg-slate-50 text-xs font-mono text-slate-400 text-center">
                      {rowIndex + 1}
                    </td>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-6 py-2 border-r border-slate-100 whitespace-pre-wrap">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultsTable;