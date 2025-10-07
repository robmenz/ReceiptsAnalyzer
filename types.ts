
export interface ReceiptAnalysis {
  receipt_id: string;
  is_receipt: boolean;
  detection_confidence: number;
  country: string;
  country_confidence: number;
  receipt_type: 'Fiscal' | 'POS' | 'Mixed' | 'Unknown';
  merchant_name: string | null;
  merchant_address: string | null;
  date: string | null;
  time: string | null;
  currency: string | null;
  subtotal: number | null;
  tax: number | null;
  total_amount: number | null;
  payment_method: string | null;
  card_last4: string | null;
  fiscal_id: string | null;
  contains_electronic_payment: boolean;
  electronic_payment_snippet: string | null;
  notes: string;
}
