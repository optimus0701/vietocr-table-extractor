import * as pdfjsLibProxy from 'pdfjs-dist';
import { PDF_WORKER_URL, PDF_RENDER_SCALE } from '../constants';

// Handle ES module import differences where exports might be under .default
const pdfjsLib = (pdfjsLibProxy as any).default || pdfjsLibProxy;

// Initialize worker
if (pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
} else {
  console.warn("PDF.js GlobalWorkerOptions not found, PDF processing may fail.");
}

export class PdfProcessor {
  private pdf: any = null;

  /**
   * Loads the PDF document from a File object
   */
  async load(file: File): Promise<number> {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    this.pdf = await loadingTask.promise;
    return this.pdf.numPages;
  }

  /**
   * Renders a specific page to a base64 JPEG image.
   * Uses high quality settings and scaling for OCR.
   */
  async getPageImage(pageNumber: number): Promise<string> {
    if (!this.pdf) throw new Error("PDF not loaded");
    
    const page = await this.pdf.getPage(pageNumber);
    
    // Determine scale for better OCR resolution (uses constant)
    const viewport = page.getViewport({ scale: PDF_RENDER_SCALE });
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) throw new Error('Could not create canvas context');

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };

    await page.render(renderContext).promise;
    
    // Convert to base64 string (JPEG 0.85 quality is efficient for storage while maintaining text clarity)
    const base64 = canvas.toDataURL('image/jpeg', 0.85);
    
    return base64;
  }
}

export const readFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};