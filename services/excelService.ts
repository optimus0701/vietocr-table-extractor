import * as XLSX from 'xlsx';

export const generateExcel = (data: string[][], filename: string) => {
  // Create a new workbook
  const workbook = XLSX.utils.book_new();
  
  // Create a worksheet from the array of arrays
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  
  // Append worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, "Extracted Data");
  
  // Generate file download
  XLSX.writeFile(workbook, `${filename.replace(/\.[^/.]+$/, "")}_extracted.xlsx`);
};

export const combinePagesToSingleSheet = (pagesData: string[][][]): string[][] => {
    // Simply concatenate all rows from all pages
    // Note: Logic might need adjustment if headers are repeated on every page.
    // For now, we will keep all rows to be safe, user can delete duplicate headers in Excel.
    return pagesData.flat();
};