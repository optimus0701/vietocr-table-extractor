export const MAX_FILE_SIZE_MB = 20;
export const SUPPORTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const SUPPORTED_PDF_TYPES = ['application/pdf'];

// PDF.js worker via CDN for stability in non-bundled environments
export const PDF_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

export const GEMINI_MODEL = 'gemini-2.5-flash';

// OCR & API Config
export const PDF_RENDER_SCALE = 2.5; // High scale to improve clarity of blurry text and dense tables
export const API_MAX_RETRIES = 5; // Increased retries to handle temporary 429s during large batches
export const API_RETRY_BASE_DELAY = 2000; // Initial backoff delay (2s)
export const API_RATE_LIMIT_DELAY = 4000; // Mandatory delay between page requests to respect free tier limits