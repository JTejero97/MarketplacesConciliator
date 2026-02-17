import React from 'react';
import { ProcessedRow } from '../types';
import { formatCurrency } from '../utils/dataProcessor';
import { Download } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ProcessedTableProps {
  data: ProcessedRow[];
  totals: ProcessedRow;
}

export const ProcessedTable: React.FC<ProcessedTableProps> = ({ data, totals }) => {
  
  const handleDownload = () => {
    // Column headers
    const headers = [
      'Tipo de Transacción', 
      'ID de Pedido', 
      'Fecha de pago/reembolso',
      'Total', 
      'Total Factura', 
      'Comisión Marketplace', 
      'Gastos de envio', 
      'Paquete de devolución - Gastos de envío', 
      '1% Retencion', 
      'Importe Retenido', 
      'Total Neto', 
      'Plataforma de Venta'
    ];

    // Data rows
    const tableRows = data.map(row => [
      row.transactionType,
      row.orderId,
      row.payoutDate,
      row.total,
      row.totalFactura,
      row.commission,
      row.shippingFee,
      row.returnShippingFee,
      row.retentionFlag,
      row.retainedAmount,
      row.netTotal,
      row.sellingPlatform
    ]);

    // Totals row
    const totalsRow = [
      '',
      totals.orderId, // 'TOTAL BANCO'
      '',
      totals.total,
      totals.totalFactura,
      totals.commission,
      totals.shippingFee,
      totals.returnShippingFee,
      '-',
      totals.retainedAmount,
      totals.netTotal,
      ''
    ];

    const worksheetData = [headers, ...tableRows, totalsRow];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Conciliación");

    // Generate buffer
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'conciliacion_pagos_marketplaces.xlsx');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end mb-4">
        <button 
          onClick={handleDownload}
          className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-all shadow-lg hover:shadow-brand-500/30 font-semibold text-sm transform active:scale-95 duration-200"
        >
          <Download className="w-5 h-5" />
          Descargar Reporte Conciliado (.xlsx)
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm whitespace-nowrap">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Tipo de Transacción</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">ID de Pedido</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha</th>
              
              <th className="px-6 py-4 text-right text-xs font-bold text-slate-900 bg-slate-100 uppercase tracking-wider border-l border-slate-200">Total</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-emerald-700 bg-emerald-50/50 uppercase tracking-wider">Total Factura</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-rose-700 bg-rose-50/50 uppercase tracking-wider">Comisión Marketplace</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-amber-700 bg-amber-50/50 uppercase tracking-wider">Envío</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Devolución</th>
              
              <th className="px-6 py-4 text-center text-xs font-bold text-indigo-700 bg-indigo-50/50 uppercase tracking-wider border-l border-slate-200">Retención (1%)</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-indigo-700 bg-indigo-50/50 uppercase tracking-wider">Imp. Retenido</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-white bg-slate-800 uppercase tracking-wider border-l border-slate-700">Total Neto</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Plataforma</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {data.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-3 text-slate-600 text-xs">{row.transactionType}</td>
                <td className="px-6 py-3 text-slate-500 font-mono text-xs">{row.orderId}</td>
                <td className="px-6 py-3 text-slate-500 text-xs">{row.payoutDate}</td>
                
                <td className="px-6 py-3 text-right font-bold text-slate-700 bg-slate-50 group-hover:bg-white border-l border-slate-100 border-r">
                  {formatCurrency(row.total)}
                </td>
                
                <td className="px-6 py-3 text-right font-mono text-emerald-600 bg-emerald-50/10 group-hover:bg-emerald-50 text-xs">{formatCurrency(row.totalFactura)}</td>
                <td className="px-6 py-3 text-right font-mono text-rose-600 bg-rose-50/10 group-hover:bg-rose-50 text-xs">{formatCurrency(row.commission)}</td>
                <td className="px-6 py-3 text-right font-mono text-amber-600 bg-amber-50/10 group-hover:bg-amber-50 text-xs">{formatCurrency(row.shippingFee)}</td>
                <td className="px-6 py-3 text-right font-mono text-slate-400 text-xs">{formatCurrency(row.returnShippingFee)}</td>
                
                <td className="px-6 py-3 text-center font-bold text-indigo-600 bg-indigo-50/10 group-hover:bg-indigo-50 border-l border-slate-100 text-xs">{row.retentionFlag}</td>
                <td className="px-6 py-3 text-right font-mono text-indigo-600 bg-indigo-50/10 group-hover:bg-indigo-50 text-xs">{formatCurrency(row.retainedAmount)}</td>
                
                <td className="px-6 py-3 text-right font-bold text-slate-900 bg-slate-100 border-l border-slate-200 group-hover:bg-slate-200">
                  {formatCurrency(row.netTotal)}
                </td>
                
                <td className="px-6 py-3 text-slate-400 text-xs">{row.sellingPlatform}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-900 text-white font-bold text-sm shadow-inner relative z-10">
            <tr>
              <td className="px-6 py-5"></td> {/* Transaction Type */}
              <td className="px-6 py-5 whitespace-nowrap text-brand-400 tracking-wider">TOTAL BANCO</td>
              <td className="px-6 py-5"></td> {/* Date */}
              
              {/* Totals */}
              <td className="px-6 py-5 text-right border-l border-slate-700">{formatCurrency(totals.total)}</td>
              <td className="px-6 py-5 text-right text-emerald-400">{formatCurrency(totals.totalFactura)}</td>
              <td className="px-6 py-5 text-right text-rose-400">{formatCurrency(totals.commission)}</td>
              <td className="px-6 py-5 text-right text-amber-400">{formatCurrency(totals.shippingFee)}</td>
              <td className="px-6 py-5 text-right text-slate-400">{formatCurrency(totals.returnShippingFee)}</td>
              
              <td className="px-6 py-5 text-center border-l border-slate-700">-</td> {/* Retention Flag */}
              <td className="px-6 py-5 text-right text-indigo-300">{formatCurrency(totals.retainedAmount)}</td>
              <td className="px-6 py-5 text-right bg-black text-lg border-l border-slate-700 text-brand-300">{formatCurrency(totals.netTotal)}</td>
              
              <td className="px-6 py-5"></td> {/* Platform */}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};