import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import ProcessingView from './components/ProcessingView';
import ResultsTable from './components/ResultsTable';
import { AppStatus, ProcessedPage, ProcessingProgress } from './types';
import { SUPPORTED_IMAGE_TYPES, SUPPORTED_PDF_TYPES, API_RATE_LIMIT_DELAY } from './constants';
import { PdfProcessor, readFileToBase64 } from './services/pdfService';
import { extractTableData } from './services/geminiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [pages, setPages] = useState<ProcessedPage[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [progress, setProgress] = useState<ProcessingProgress>({
    currentPage: 0,
    totalPages: 0,
    message: ''
  });
  const [error, setError] = useState<string | null>(null);

  const handleFileProcessing = useCallback(async (file: File) => {
    setStatus(AppStatus.PROCESSING);
    setFileName(file.name);
    setError(null);
    setPages([]);
    
    try {
      let totalPages = 0;
      let pdfProcessor: PdfProcessor | null = null;
      let singleImage: string | null = null;

      // 1. Initialize Source
      setProgress({ currentPage: 0, totalPages: 0, message: 'Analyzing file structure...' });
      
      if (SUPPORTED_PDF_TYPES.includes(file.type)) {
        // Initialize the processor but don't convert everything yet (Lazy Loading)
        pdfProcessor = new PdfProcessor();
        totalPages = await pdfProcessor.load(file);
      } else if (SUPPORTED_IMAGE_TYPES.includes(file.type)) {
        singleImage = await readFileToBase64(file);
        totalPages = 1;
      }

      // 2. Process Loop (Sequential to respect Rate Limits and Memory)
      for (let i = 0; i < totalPages; i++) {
        const pageNum = i + 1;
        
        setProgress({ 
          currentPage: pageNum, 
          totalPages, 
          message: `Processing page ${pageNum} of ${totalPages}... (Extracting Tables)` 
        });

        // Get Image for current page only
        let currentImage = '';
        if (pdfProcessor) {
            // Convert specific page to image on-demand
            currentImage = await pdfProcessor.getPageImage(pageNum);
        } else if (singleImage) {
            currentImage = singleImage;
        }

        // Extract Data with AI
        const extractedRows = await extractTableData(currentImage);
        
        // Update Results State
        const newPage: ProcessedPage = {
          pageNumber: pageNum,
          imageUrl: currentImage,
          rows: extractedRows,
          status: 'completed'
        };

        // Append immediately so user sees progress
        setPages(prev => [...prev, newPage]);

        // 3. Rate Limit Handling for Bulk Processing
        // If there are more pages to go, wait to avoid hitting free tier RPM limits
        if (i < totalPages - 1) {
           const delayMsg = `Cooling down API (${API_RATE_LIMIT_DELAY/1000}s)...`;
           setProgress(p => ({ ...p, message: delayMsg }));
           await new Promise(resolve => setTimeout(resolve, API_RATE_LIMIT_DELAY));
        }
      }

      setStatus(AppStatus.REVIEW);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during processing.");
      setStatus(AppStatus.ERROR);
    }
  }, []);

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setPages([]);
    setFileName("");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {status === AppStatus.IDLE && (
          <div className="max-w-3xl mx-auto mt-12">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-4">
                Convert Images & PDFs to Excel
              </h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Upload your documents. Our AI handles Vietnamese text, blurry scans, and wide tables with high accuracy.
              </p>
            </div>
            <FileUploader onFileSelected={handleFileProcessing} />
            
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard 
                title="Vietnamese OCR" 
                desc="Specialized AI model tuned for accurate Vietnamese language extraction."
              />
              <FeatureCard 
                title="Blurry Text Fix" 
                desc="Smart inference restores information from low-quality or blurred scans."
              />
              <FeatureCard 
                title="Large File Support" 
                desc="Streaming architecture handles large PDFs without crashing your browser."
              />
            </div>
          </div>
        )}

        {status === AppStatus.PROCESSING && (
          <div className="flex items-center justify-center h-[60vh]">
            <ProcessingView progress={progress} />
          </div>
        )}

        {status === AppStatus.REVIEW && (
          <ResultsTable 
            pages={pages} 
            fileName={fileName} 
            onReset={handleReset} 
          />
        )}

        {status === AppStatus.ERROR && (
          <div className="max-w-md mx-auto mt-20 text-center bg-white p-8 rounded-2xl shadow-sm border border-red-100">
             <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
               <span className="text-2xl">⚠️</span>
             </div>
             <h3 className="text-xl font-bold text-slate-900 mb-2">Processing Failed</h3>
             <p className="text-slate-600 mb-6">{error}</p>
             <button 
               onClick={handleReset}
               className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
             >
               Try Again
             </button>
          </div>
        )}

      </main>
    </div>
  );
};

const FeatureCard: React.FC<{title: string, desc: string}> = ({ title, desc }) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
    <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
    <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
  </div>
);

export default App;