export interface CSVData {
  headers: string[];
  rows: string[][];
}

export interface ProcessedRow {
  id: string; // Unique key for React rendering
  orderItemId: string; // Used for grouping logic
  transactionType: string;
  orderId: string;
  payoutDate: string;
  sellingPlatform: string;
  
  // Financial fields
  totalFactura: number;
  commission: number;
  shippingFee: number;
  returnShippingFee: number;
  
  // Calculated fields
  total: number;
  retentionFlag: number; // 1% Retencion (1 or 0)
  retainedAmount: number;
  netTotal: number;
}