import React, { useState } from 'react';
import { ReceiptAnalysis } from '../types';
import { exportToXLSX, exportToCSV } from '../utils/export';
import { DownloadIcon, RedoIcon, FileTextIcon, ChevronDownIcon } from './Icon';

interface ResultsDisplayProps {
  result: ReceiptAnalysis[];
  analyzedFiles: File[];
  onReset: () => void;
}

const ResultRow: React.FC<{ label: string; value: React.ReactNode; isBoolean?: boolean }> = ({ label, value, isBoolean = false }) => (
  <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
    <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</dt>
    <dd className={`mt-1 text-sm sm:mt-0 sm:col-span-2 ${isBoolean ? (value ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-red-600 dark:text-red-400 font-semibold') : 'text-slate-900 dark:text-white'}`}>
      {value === null || value === undefined || value === '' ? <span className="text-slate-400 italic">N/A</span> : String(value)}
    </dd>
  </div>
);

const ReceiptCard: React.FC<{ receipt: ReceiptAnalysis, index: number, total: number }> = ({ receipt, index, total }) => {
    const [isOpen, setIsOpen] = useState(index === 0); // Open the first receipt by default

    return (
        <div className="border border-slate-200 dark:border-slate-700 rounded-lg mb-4">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-t-lg hover:bg-slate-100 dark:hover:bg-slate-700/50"
                aria-expanded={isOpen}
                aria-controls={`receipt-details-${index}`}
            >
                <div className="font-semibold text-slate-800 dark:text-slate-200 text-left">
                    Receipt {index + 1} of {total}: <span className="font-normal text-slate-600 dark:text-slate-400">{receipt.merchant_name || 'Unknown Merchant'} - {receipt.total_amount ? `${receipt.total_amount.toFixed(2)} ${receipt.currency || ''}`.trim() : 'No Total'}</span>
                </div>
                <ChevronDownIcon className={`h-5 w-5 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div id={`receipt-details-${index}`} className="p-4 border-t border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700">
                     <ResultRow label="Is Receipt" value={receipt.is_receipt ? `Yes (${(receipt.detection_confidence * 100).toFixed(0)}% confident)` : `No (${(receipt.detection_confidence * 100).toFixed(0)}% confident)`} />
                    <ResultRow label="Merchant" value={receipt.merchant_name} />
                    <ResultRow label="Address" value={receipt.merchant_address} />
                    <ResultRow label="Total Amount" value={receipt.total_amount ? `${receipt.total_amount.toFixed(2)} ${receipt.currency || ''}`.trim() : null} />
                    <ResultRow label="Date & Time" value={`${receipt.date || ''} ${receipt.time || ''}`.trim() || null} />
                    <ResultRow label="Receipt Type" value={receipt.receipt_type} />
                    <ResultRow label="Country" value={receipt.country ? `${receipt.country} (${(receipt.country_confidence * 100).toFixed(0)}% confident)` : null} />
                    <ResultRow label="Payment Method" value={receipt.payment_method} />
                    <ResultRow label="Card Last 4" value={receipt.card_last4} />
                    <ResultRow label="Fiscal ID" value={receipt.fiscal_id} />
                    <ResultRow label="Electronic Payment" value={receipt.contains_electronic_payment ? 'Detected' : 'Not Detected'} isBoolean={true} />
                    {receipt.contains_electronic_payment && <ResultRow label="Payment Snippet" value={receipt.electronic_payment_snippet} />}
                    <ResultRow label="Notes" value={receipt.notes} />
                </div>
            )}
        </div>
    );
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, analyzedFiles, onReset }) => {
  const hasReceipts = result && result.length > 0;
  const baseFileName = analyzedFiles.length === 1 ? analyzedFiles[0].name : `receipt_analysis_${analyzedFiles.length}_files`;
  
  return (
    <div className="animate-fade-in">
      <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Analysis Complete</h2>
        <div className="flex items-center space-x-2">
            {hasReceipts && (
                <>
                    <button onClick={() => exportToXLSX(result, baseFileName)} title="Export to Excel" className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700">
                        <DownloadIcon className="h-4 w-4 mr-2"/> Excel
                    </button>
                    <button onClick={() => exportToCSV(result, baseFileName)} title="Export to CSV" className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                        <DownloadIcon className="h-4 w-4 mr-2"/> CSV
                    </button>
                </>
            )}
             <button onClick={onReset} className="inline-flex items-center px-4 py-2 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md shadow-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                <RedoIcon className="h-4 w-4 mr-2"/>
                Analyze Another
            </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="max-h-[70vh] overflow-auto pr-2">
          <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">Analyzed Files ({analyzedFiles.length})</h3>
           <div className="space-y-2">
            {analyzedFiles.map((file, index) => (
                <div key={`${file.name}-${index}`} className="flex items-center p-2 bg-slate-100 dark:bg-slate-800/50 rounded-md">
                    <FileTextIcon className="h-6 w-6 text-slate-400 mr-3 flex-shrink-0" />
                    <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{file.name}</span>
                </div>
            ))}
          </div>
        </div>
        <div>
            <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white">
                Extracted Data: <span className="text-indigo-500 font-bold">{result.length}</span> {result.length === 1 ? 'Receipt' : 'Receipts'} Found
            </h3>
            <div className="max-h-[65vh] overflow-y-auto pr-2">
                {hasReceipts ? (
                    result.map((receipt, index) => (
                        <ReceiptCard key={receipt.receipt_id || index} receipt={receipt} index={index} total={result.length}/>
                    ))
                ) : (
                    <div className="text-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
                        <p className="text-slate-600 dark:text-slate-400">No receipts were found in the provided files.</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};
