import { CSVData, ProcessedRow } from '../types';

export const processTransactions = (data: CSVData): ProcessedRow[] => {
  const { headers, rows } = data;

  // Helper to find column index by name (case insensitive)
  const getIndex = (name: string) => headers.findIndex(h => h.toLowerCase().trim() === name.toLowerCase());

  const idx = {
    orderItemId: getIndex('Order Item ID'),
    transactionType: getIndex('Transaction Type'),
    orderId: getIndex('Order ID'),
    payoutDate: getIndex('Payout / Refund Date'),
    sellingPlatform: getIndex('Selling platform'),
    amount: getIndex('Amount'),
    feeName: getIndex('Fee Name'),
  };

  // Validate critical columns exist
  if (idx.orderItemId === -1 || idx.transactionType === -1 || idx.amount === -1 || idx.feeName === -1) {
    console.warn("Faltan columnas críticas en el archivo.");
    return [];
  }

  // Pandas groupby replacement: Map<Key, AggregatedObject>
  const groups = new Map<string, ProcessedRow>();

  rows.forEach((row) => {
    if (row.length < headers.length) return;

    const orderItemId = String(row[idx.orderItemId] || '');
    const transactionType = String(row[idx.transactionType] || '');
    
    // Key based on: ['Order Item ID', 'Transaction Type']
    const key = `${orderItemId}|${transactionType}`;

    if (!groups.has(key)) {
      groups.set(key, {
        id: key,
        orderItemId,
        transactionType,
        orderId: idx.orderId !== -1 ? String(row[idx.orderId]) : '',
        payoutDate: idx.payoutDate !== -1 ? String(row[idx.payoutDate]) : '',
        sellingPlatform: idx.sellingPlatform !== -1 ? String(row[idx.sellingPlatform]) : '',
        totalFactura: 0,
        commission: 0,
        shippingFee: 0,
        returnShippingFee: 0,
        total: 0,
        retentionFlag: 0,
        retainedAmount: 0,
        netTotal: 0
      });
    }

    const currentGroup = groups.get(key)!;
    const amountStr = idx.amount !== -1 ? String(row[idx.amount]) : '0';
    const amount = parseFloat(amountStr) || 0;
    const feeName = idx.feeName !== -1 ? String(row[idx.feeName])?.trim() : '';

    // Lógica de captura de montos (incluyendo créditos y reversiones)
    if (['Item Price Credit', 'Reversal Item Price', 'Reversal Item Price Subsidy'].includes(feeName)) {
      currentGroup.totalFactura += amount;
    }

    if (['Commission', 'Reversal Commission'].includes(feeName)) {
      currentGroup.commission += amount;
    }

    if (feeName === 'Shipping Fee Paid by Seller') {
      currentGroup.shippingFee += amount;
    }
    
    // Gastos de envío de devolución si aplica
    if (feeName === 'Return Shipping Fee Paid by Seller') {
        currentGroup.returnShippingFee += amount;
    }
  });

  // Post-processing: Calculate Total, Retention, Net Total
  let processedRows = Array.from(groups.values()).map(row => {
    row.total = row.totalFactura + row.commission + row.shippingFee + row.returnShippingFee;

    const platform = row.sellingPlatform.toLowerCase().trim();
    const isMiravia = platform.includes('miravia');
    
    row.retentionFlag = isMiravia ? 1 : 0;
    row.retainedAmount = isMiravia ? row.total * 0.01 : 0;
    row.netTotal = row.total - row.retainedAmount;

    return row;
  });

  // ORDENAMIENTO: Primero todas las ventas ('Transaction') y al final todas las devoluciones ('Refund')
  processedRows.sort((a, b) => {
    const typeA = a.transactionType.toLowerCase();
    const typeB = b.transactionType.toLowerCase();
    
    if (typeA.includes('transaction') && !typeB.includes('transaction')) return -1;
    if (!typeA.includes('transaction') && typeB.includes('transaction')) return 1;
    if (typeA.includes('refund') && !typeB.includes('refund')) return 1;
    if (!typeA.includes('refund') && typeB.includes('refund')) return -1;
    
    return 0;
  });

  return processedRows;
};

export const calculateTotals = (rows: ProcessedRow[]): ProcessedRow => {
  return rows.reduce((acc, row) => ({
    ...acc,
    totalFactura: acc.totalFactura + row.totalFactura,
    commission: acc.commission + row.commission,
    shippingFee: acc.shippingFee + row.shippingFee,
    returnShippingFee: acc.returnShippingFee + row.returnShippingFee,
    total: acc.total + row.total,
    retainedAmount: acc.retainedAmount + row.retainedAmount,
    netTotal: acc.netTotal + row.netTotal,
    retentionFlag: 0 
  }), {
    id: 'TOTALS',
    orderItemId: '',
    transactionType: '',
    orderId: 'TOTAL BANCO', // Fila final absoluta
    payoutDate: '',
    sellingPlatform: '',
    totalFactura: 0,
    commission: 0,
    shippingFee: 0,
    returnShippingFee: 0,
    total: 0,
    retentionFlag: 0,
    retainedAmount: 0,
    netTotal: 0
  } as ProcessedRow);
};

export const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(val);
};