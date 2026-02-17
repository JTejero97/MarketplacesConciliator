import React from 'react';
import { ProcessedRow } from '../types';
import { formatCurrency } from '../utils/dataProcessor';
import { Wallet, TrendingDown, Truck, ArrowRightCircle } from 'lucide-react';

interface KPIGridProps {
  totals: ProcessedRow;
}

export const KPIGrid: React.FC<KPIGridProps> = ({ totals }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Facturado */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Facturado</h4>
          <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
        <div>
          <span className="text-2xl font-bold text-slate-800">{formatCurrency(totals.totalFactura)}</span>
          <p className="text-xs text-emerald-600 font-medium mt-1">+ Ingresos brutos</p>
        </div>
      </div>

      {/* Total Comisiones */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Comisiones</h4>
          <div className="p-2 bg-rose-100 rounded-lg text-rose-600">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>
        <div>
          <span className="text-2xl font-bold text-rose-700">{formatCurrency(totals.commission)}</span>
          <p className="text-xs text-rose-600 font-medium mt-1">Costes plataforma</p>
        </div>
      </div>

      {/* Total Envíos */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Envíos</h4>
          <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
            <Truck className="w-5 h-5" />
          </div>
        </div>
        <div>
          <span className="text-2xl font-bold text-amber-700">{formatCurrency(totals.shippingFee)}</span>
          <p className="text-xs text-amber-600 font-medium mt-1">Logística</p>
        </div>
      </div>

      {/* TOTAL A INGRESAR */}
      <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-lg flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10">
          <ArrowRightCircle className="w-24 h-24 text-white" />
        </div>
        <div className="flex justify-between items-start mb-2 relative z-10">
          <h4 className="text-xs font-bold text-brand-200 uppercase tracking-wide">TOTAL A INGRESAR</h4>
          <div className="p-2 bg-brand-500/20 rounded-lg text-brand-300">
            <ArrowRightCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="relative z-10">
          <span className="text-2xl font-bold text-white tracking-tight">{formatCurrency(totals.netTotal)}</span>
          <p className="text-xs text-brand-200 font-medium mt-1">Neto final conciliado</p>
        </div>
      </div>
    </div>
  );
};