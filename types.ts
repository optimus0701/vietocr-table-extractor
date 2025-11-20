export enum AppStatus {
  IDLE = 'IDLE',
  PREVIEW = 'PREVIEW',
  PROCESSING = 'PROCESSING',
  REVIEW = 'REVIEW',
  ERROR = 'ERROR'
}

export interface ProcessedPage {
  pageNumber: number;
  imageUrl: string;
  rows: string[][]; // Array of rows, where each row is an array of cell strings
  status: 'pending' | 'processing' | 'completed' | 'error';
}

export interface ExtractionResult {
  fileName: string;
  totalRows: number;
  pages: ProcessedPage[];
}

export interface ProcessingProgress {
  currentPage: number;
  totalPages: number;
  message: string;
}