import React from 'react';
import { FileUploader } from './FileUploader';
import { LayoutDashboard, FileSpreadsheet, Info } from 'lucide-react';

interface SidebarProps {
  onFileSelect: (file: File) => void;
  loading: boolean;
  currentFile: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ onFileSelect, loading, currentFile }) => {
  return (
    <aside className="w-80 bg-slate-900 text-white flex flex-col h-screen border-r border-slate-800 flex-shrink-0">
      {/* Brand */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2 bg-brand-600 rounded-lg">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Tesorería</span>
        </div>
        <p className="text-slate-400 text-xs pl-1">Conciliador de Pagos v1.0</p>
      </div>

      {/* Main Actions */}
      <div className="p-6 flex-1 overflow-y-auto">
        <div className="mb-8">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4" />
            Cargar Datos
          </h3>
          <FileUploader 
            onFileSelect={onFileSelect} 
            loading={loading} 
            currentFile={currentFile} 
          />
        </div>

        <div className="mb-8">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Instrucciones
          </h3>
          <div className="text-sm text-slate-400 space-y-3 leading-relaxed">
            <p>
              Esta herramienta transforma los archivos <strong className="text-slate-200">Transaction Overview</strong> de Excel en reportes conciliados.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-1 marker:text-brand-500">
              <li>Sube el archivo Excel (.xlsx) exportado.</li>
              <li>El sistema agrupará por Pedido y Tipo de Transacción.</li>
              <li>Las ventas ('Transaction') aparecen primero y las devoluciones ('Refund') al final.</li>
              <li>Se calculan automáticamente las retenciones de la plataforma.</li>
              <li>Descarga el reporte Excel final con el "TOTAL BANCO" cuadrado.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 bg-slate-950 text-xs text-slate-500 text-center">
        &copy; {new Date().getFullYear()} Departamento Financiero
      </div>
    </aside>
  );
};