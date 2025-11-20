import React from 'react';
import { Table, FileSpreadsheet } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Table className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">VietOCR Table Extractor</h1>
            <p className="text-xs text-slate-500">Image/PDF to Excel • Vietnamese Support</p>
          </div>
        </div>
        <a 
            href="https://ai.google.dev/" 
            target="_blank" 
            rel="noreferrer"
            className="hidden sm:flex items-center text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
        >
            Powered by Gemini <FileSpreadsheet className="ml-2 w-4 h-4" />
        </a>
      </div>
    </header>
  );
};

export default Header;