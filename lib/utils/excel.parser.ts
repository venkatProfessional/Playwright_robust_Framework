import * as xlsx from 'xlsx';

export class ExcelParser {
    
    /**
     * Reads a specific sheet from an Excel file and converts it into a JSON object array.
     * @param filePath The absolute path to the excel file
     * @param sheetName The name of the sheet to read (defaults to the first sheet)
     * @returns Array of objects mapped to column headers
     */
    static convertExcelToJson(filePath: string, sheetName?: string): any[] {
        const workbook = xlsx.readFile(filePath);
        
        // Use provided sheetName or default to first sheet
        const targetSheetName = sheetName || workbook.SheetNames[0];
        const worksheet = workbook.Sheets[targetSheetName];

        if (!worksheet) {
            throw new Error(`Sheet ${targetSheetName} does not exist in file ${filePath}`);
        }

        // Convert the raw worksheet data into a clean JSON array mapping against Header Row 1
        return xlsx.utils.sheet_to_json(worksheet);
    }
}
