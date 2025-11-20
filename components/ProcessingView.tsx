import React from 'react';
import { Loader2, CheckCircle2, FileText } from 'lucide-react';
import { ProcessingProgress } from '../types';

interface ProcessingViewProps {
  progress: ProcessingProgress;
}

const ProcessingView: React.FC<ProcessingViewProps> = ({ progress }) => {
  const percent = progress.totalPages > 0 
    ? Math.round(((progress.currentPage) / progress.totalPages) * 100) 
    : 0;

  return (
    <div className="w-full max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center">
      <div className="relative mb-6">
        <div className="w-20 h-20 mx-auto bg-blue-50 rounded-full flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        </div>
        <div className="absolute bottom-0 right-1/2 translate-x-8 translate-y-2 bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-medium flex items-center border border-green-200">
          <FileText className="w-3 h-3 mr-1" />
          Page {progress.currentPage} of {progress.totalPages}
        </div>
      </div>

      <h3 className="text-xl font-semibold text-slate-900 mb-2">Extracting Data...</h3>
      <p className="text-slate-500 text-sm mb-6">{progress.message}</p>

      <div className="w-full bg-slate-100 rounded-full h-2.5 mb-2 overflow-hidden">
        <div 
          className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${percent}%` }}
        ></div>
      </div>
      <p className="text-xs text-slate-400 font-medium text-right">{percent}% Completed</p>
    </div>
  );
};

export default ProcessingView;