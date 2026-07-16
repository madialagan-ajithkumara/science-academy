import { api } from "./api";
import type {
  CreateInvoiceValues,
  FeeStructureDto,
  FeeStructureFormValues,
  InvoiceDto,
  PaymentDto,
  PaymentMethod,
  RevenueReportDto,
} from "../types/fees";

export const feeStructuresApi = {
  list: () => api.get<FeeStructureDto[]>("/fee-structures").then((r) => r.data),
  create: (data: FeeStructureFormValues) => api.post<FeeStructureDto>("/fee-structures", data).then((r) => r.data),
  update: (id: string, data: FeeStructureFormValues) =>
    api.put<FeeStructureDto>(`/fee-structures/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/fee-structures/${id}`),
};

export const invoicesApi = {
  list: () => api.get<InvoiceDto[]>("/invoices").then((r) => r.data),
  create: (data: CreateInvoiceValues) => api.post<InvoiceDto[]>("/invoices", data).then((r) => r.data),
  cancel: (id: string) => api.post(`/invoices/${id}/cancel`),
  recordPayment: (id: string, amount: number, method: PaymentMethod, reference?: string) =>
    api.post<InvoiceDto>(`/invoices/${id}/payments`, { amount, method, reference }).then((r) => r.data),
  paymentsForInvoice: (id: string) => api.get<PaymentDto[]>(`/invoices/${id}/payments`).then((r) => r.data),
  myInvoices: () => api.get<InvoiceDto[]>("/invoices/me").then((r) => r.data),
  forStudent: (studentId: string) => api.get<InvoiceDto[]>(`/invoices/student/${studentId}`).then((r) => r.data),
};

export const reportsApi = {
  revenue: () => api.get<RevenueReportDto>("/reports/revenue").then((r) => r.data),
};
