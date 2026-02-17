import React, { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { DataPreview } from './components/DataPreview';
import { ProcessedTable } from './components/ProcessedTable';
import { KPIGrid } from './components/KPIGrid';
import { processTransactions, calculateTotals } from './utils/dataProcessor';
import { CSVData, ProcessedRow } from './types';
import { CheckCircle2, FileText, Database } from 'lucide-react';
import * as XLSX from 'xlsx';

type Tab = 'report' | 'raw';

export default function App() {
  const [csvData, setCsvData] = useState<CSVData | null>(null);
  const [processedData, setProcessedData] = useState<ProcessedRow[] | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('report');

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    setError(null);
    setFileName(file.name);
    setCsvData(null);
    setProcessedData(null);
    
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      
      // Convert to array of arrays (compatible with our existing CSVData type)
      const jsonData = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 });
      
      if (jsonData.length === 0) {
        throw new Error("El archivo Excel parece estar vacío.");
      }
      
      const headers = (jsonData[0] || []).map(h => String(h));
      const rows = jsonData.slice(1).map(row => row.map(cell => cell === null || cell === undefined ? '' : String(cell)));

      const parsedData: CSVData = { headers, rows: jsonData.slice(1, 100) as string[][] }; // Keep a subset for preview
      setCsvData(parsedData);
      
      // Full data for processing (not limited to first 100)
      const fullParsedData: CSVData = { headers, rows: rows as string[][] };
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const processed = processTransactions(fullParsedData);
      setProcessedData(processed);
      setActiveTab('report');

    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido al procesar el archivo.");
      setCsvData(null);
      setProcessedData(null);
    } finally {
      setLoading(false);
    }
  };

  const totals = useMemo(() => {
    return processedData ? calculateTotals(processedData) : null;
  }, [processedData]);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Sidebar */}
      <Sidebar 
        onFileSelect={handleFileSelect} 
        loading={loading} 
        currentFile={fileName} 
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shrink-0">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Herramienta de Conciliación de Marketplaces
          </h1>
          {processedData && (
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4" />
              Archivo procesado y cuadrado correctamente
            </div>
          )}
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 shadow-sm animate-fadeIn">
                <strong>Error:</strong> {error}
              </div>
            )}

            {!processedData && !loading && !error && (
              <div className="flex flex-col items-center justify-center h-96 text-center space-y-4 opacity-50">
                <div className="p-6 bg-slate-100 rounded-full">
                  <FileText className="w-12 h-12 text-slate-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-600">Esperando archivo...</h2>
                  <p className="text-slate-500">Usa el panel lateral para cargar tu Excel (.xlsx) de transacciones.</p>
                </div>
              </div>
            )}

            {processedData && totals && (
              <div className="animate-slideUp fade-in">
                {/* KPIs */}
                <KPIGrid totals={totals} />

                {/* Tabs */}
                <div className="mt-8">
                  <div className="border-b border-slate-200 mb-6">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                      <button
                        onClick={() => setActiveTab('report')}
                        className={`
                          group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm
                          ${activeTab === 'report'
                            ? 'border-brand-600 text-brand-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}
                        `}
                      >
                        <FileText className={`
                          -ml-0.5 mr-2 h-5 w-5
                          ${activeTab === 'report' ? 'text-brand-500' : 'text-slate-400 group-hover:text-slate-500'}
                        `} />
                        📊 Reporte de Conciliación
                      </button>

                      <button
                        onClick={() => setActiveTab('raw')}
                        className={`
                          group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm
                          ${activeTab === 'raw'
                            ? 'border-brand-600 text-brand-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}
                        `}
                      >
                        <Database className={`
                          -ml-0.5 mr-2 h-5 w-5
                          ${activeTab === 'raw' ? 'text-brand-500' : 'text-slate-400 group-hover:text-slate-500'}
                        `} />
                        📂 Datos en Bruto
                      </button>
                    </nav>
                  </div>

                  {/* Tab Content */}
                  <div className="min-h-[500px]">
                    {activeTab === 'report' ? (
                      <ProcessedTable data={processedData} totals={totals} />
                    ) : (
                      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Vista Previa de Archivo Original</h3>
                        {csvData && <DataPreview data={csvData} />}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}