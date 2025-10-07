import { ReceiptAnalysis } from '../types';

// Since we are loading xlsx from a CDN, we need to declare it to TypeScript
declare var XLSX: any;

const sanitizeFilename = (filename: string) => {
    return filename.replace(/[^a-z0-9_.-]/gi, '_').toLowerCase();
}

export const exportToXLSX = (data: ReceiptAnalysis[], fileName: string = 'receipt_analysis') => {
    if (!data || data.length === 0) {
        alert("No data to export.");
        return;
    }
    
    const dataForSheet = data.map(item => ({
        'Receipt ID': item.receipt_id,
        'Is Receipt': item.is_receipt,
        'Detection Confidence': item.detection_confidence,
        'Country': item.country,
        'Country Confidence': item.country_confidence,
        'Receipt Type': item.receipt_type,
        'Merchant Name': item.merchant_name,
        'Merchant Address': item.merchant_address,
        'Date': item.date,
        'Time': item.time,
        'Currency': item.currency,
        'Subtotal': item.subtotal,
        'Tax': item.tax,
        'Total Amount': item.total_amount,
        'Payment Method': item.payment_method,
        'Card Last 4': item.card_last4,
        'Fiscal ID': item.fiscal_id,
        'Contains Electronic Payment': item.contains_electronic_payment,
        'Electronic Payment Snippet': item.electronic_payment_snippet,
        'Notes': item.notes,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataForSheet);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Receipts');

    // Auto-fit columns by calculating max width for each column
    const colWidths = Object.keys(dataForSheet[0]).map(key => {
        const headerWidth = key.length;
        const maxWidth = Math.max(headerWidth, ...dataForSheet.map(row => {
            const value = (row as any)[key];
            return value ? String(value).length : 0;
        }));
        return { wch: maxWidth + 2 }; // add a little padding
    });
    worksheet["!cols"] = colWidths;
    
    const finalFileName = sanitizeFilename(`${fileName.split('.').slice(0, -1).join('.') || fileName}_analysis.xlsx`);
    XLSX.writeFile(workbook, finalFileName);
};

export const exportToCSV = (data: ReceiptAnalysis[], fileName: string = 'receipt_analysis') => {
     if (!data || data.length === 0) {
        alert("No data to export.");
        return;
    }

    const headers = [
        'receipt_id', 'is_receipt', 'detection_confidence', 'country', 'country_confidence', 'receipt_type',
        'merchant_name', 'merchant_address', 'date', 'time', 'currency', 'subtotal', 'tax', 'total_amount',
        'payment_method', 'card_last4', 'fiscal_id', 'contains_electronic_payment', 'electronic_payment_snippet', 'notes'
    ];
    
    const csvRows = data.map(row => 
        headers.map(header => {
            const value = (row as any)[header];
            if (value === null || value === undefined) return '';
            const stringValue = String(value);
            // Escape quotes and wrap in quotes if it contains a comma, newline or double-quote
            if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
            }
            return stringValue;
        }).join(',')
    );

    const csvContent = [headers.join(','), ...csvRows].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const finalFileName = sanitizeFilename(`${fileName.split('.').slice(0, -1).join('.') || fileName}_analysis.csv`);
    link.setAttribute('download', finalFileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};