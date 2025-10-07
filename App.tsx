import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Spinner } from './components/Spinner';
import { ReceiptAnalysis } from './types';
import { analyzeReceipt } from './services/geminiService';
import { LogoIcon } from './components/Icon';

const App: React.FC = () => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [analyzedFiles, setAnalyzedFiles] = useState<File[]>([]);
  const [analysisResult, setAnalysisResult] = useState<ReceiptAnalysis[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleAddFiles = (files: FileList) => {
    const newFiles = Array.from(files).filter(file => 
      !selectedFiles.some(existingFile => existingFile.name === file.name && existingFile.size === file.size) &&
      (file.type.startsWith('image/') || file.type === 'application/pdf')
    );
    setSelectedFiles(prevFiles => [...prevFiles, ...newFiles]);
  };

  const handleRemoveFile = (fileToRemove: File) => {
    setSelectedFiles(prevFiles => prevFiles.filter(file => file !== fileToRemove));
  };
  
  const fileToB64 = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });

  const handleAnalyzeClick = useCallback(async () => {
    if (selectedFiles.length === 0) {
      setError("Please select at least one file.");
      return;
    }

    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    setAnalyzedFiles([]);

    try {
      const results: ReceiptAnalysis[][] = await Promise.all(
        selectedFiles.map(async (file, index) => {
          setLoadingMessage(`Analyzing file ${index + 1} of ${selectedFiles.length}: ${file.name}`);
          const base64Data = await fileToB64(file);
          const mimeType = file.type;
          return analyzeReceipt(base64Data, mimeType);
        })
      );
      
      const combinedResults = results.flat();
      setAnalysisResult(combinedResults);
      setAnalyzedFiles(selectedFiles);
      setSelectedFiles([]);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred during analysis.");
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [selectedFiles]);

  const handleReset = () => {
    setSelectedFiles([]);
    setAnalyzedFiles([]);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  };


  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center space-x-3 mb-8">
          <LogoIcon className="h-10 w-10 text-indigo-500"/>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Receipt Analyzer</h1>
            <p className="text-slate-500 dark:text-slate-400">Extract, Classify, and Export Receipt Data with AI</p>
          </div>
        </header>
        
        <main>
          <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-lg p-6 ring-1 ring-slate-900/5 dark:ring-white/10">
            {!analysisResult && !isLoading && (
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1 max-w-md">
                  <FileUpload 
                    onFilesChange={handleAddFiles} 
                    onRemoveFile={handleRemoveFile}
                    selectedFiles={selectedFiles} 
                  />
                </div>
                <div className="flex-1 flex flex-col justify-center items-start space-y-4">
                   <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Start Analysis</h2>
                   <p className="text-slate-600 dark:text-slate-300">
                    Upload receipt images (JPG, PNG) or PDFs. The AI will process all files, extract key details, classify each receipt, and prepare a combined report for you.
                  </p>
                  <button
                    onClick={handleAnalyzeClick}
                    disabled={selectedFiles.length === 0 || isLoading}
                    className="w-full md:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:dark:bg-slate-600 transition-colors"
                  >
                    {isLoading ? <Spinner /> : `Analyze ${selectedFiles.length} File${selectedFiles.length === 1 ? '' : 's'}`}
                  </button>
                </div>
              </div>
            )}
            
            {isLoading && (
              <div className="text-center p-8">
                <div className="inline-block"><Spinner size="lg" /></div>
                <p className="mt-4 text-lg font-medium text-slate-600 dark:text-slate-300 animate-pulse">{loadingMessage || 'Preparing analysis...'}</p>
              </div>
            )}

            {error && (
               <div className="mt-4 p-4 bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded-md">
                <p className="font-bold">An Error Occurred</p>
                <p>{error}</p>
              </div>
            )}

            {analysisResult && (
              <ResultsDisplay 
                result={analysisResult} 
                analyzedFiles={analyzedFiles}
                onReset={handleReset}
              />
            )}

          </div>
        </main>
         <footer className="text-center mt-8 text-sm text-slate-500 dark:text-slate-400">
            <p>Powered by Google Gemini</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
