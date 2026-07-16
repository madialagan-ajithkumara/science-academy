export type FeeCategory = "REGISTRATION" | "MONTHLY" | "EXAMINATION" | "SPECIAL_CLASS" | "SEMINAR";
export type InvoiceStatus = "PENDING" | "PAID" | "CANCELLED";
export type PaymentMethod = "CASH" | "BANK_TRANSFER" | "ONLINE";

export interface FeeStructureDto {
  id: string;
  category: FeeCategory;
  name: string;
  amount: number;
  recurring: boolean;
}

export interface FeeStructureFormValues {
  category: FeeCategory;
  name: string;
  amount: number;
  recurring: boolean;
}

export interface InvoiceDto {
  id: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  description: string;
  category: FeeCategory | null;
  amount: number;
  paidAmount: number;
  balance: number;
  dueDate: string;
  status: InvoiceStatus;
  overdue: boolean;
}

export interface CreateInvoiceValues {
  studentIds: string[];
  feeStructureId?: string;
  description?: string;
  amountOverride?: number;
  dueDate: string;
}

export interface PaymentDto {
  id: string;
  invoiceId: string;
  amount: number;
  method: PaymentMethod;
  reference?: string | null;
  paidAt: string;
}

export interface RevenueReportDto {
  monthlyRevenue: number;
  outstandingTotal: number;
  pendingInvoiceCount: number;
  overdueInvoiceCount: number;
  paidInvoiceCount: number;
}
