export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  neighborhood?: string;
  number?: string;
}

export interface CompanyInfo {
  fantasyName: string;
  legalName: string;
  address1: string;
  address2: string;
  phone: string;
  cnpj: string;
  ie: string;
}

export enum TransactionType {
  Payable = 'PAYABLE',
  Receivable = 'RECEIVABLE',
}

export enum TransactionStatus {
  Pending = 'PENDING',
  Paid = 'PAID',
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  type: TransactionType;
  status: TransactionStatus;
  paymentDate?: string;
  installmentParentId?: string;
  installmentNumber?: number;
  totalInstallments?: number;
  clientId?: string;
}