export const INVOICE_FEATURE_KEY = "invoice_module";

export const INVOICE_STATUSES = ["pending", "paid", "cancelled"] as const;

export const INVOICE_NOTIFICATION_EVENT_TYPES = ["invoice_created"] as const;

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export type InvoiceNotificationEventType = (typeof INVOICE_NOTIFICATION_EVENT_TYPES)[number];

export type InvoiceFormInput = {
  businessId: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  currency: string;
  issueDate: string;
  dueDate?: string | null;
  pdfUrl: string;
};

export type BusinessInvoiceRecord = {
  id: string;
  business_id: string;
  invoice_number: string;
  description: string;
  amount: number;
  currency: string;
  issue_date: string;
  due_date: string | null;
  pdf_url: string;
  status: InvoiceStatus;
  created_by: string;
  updated_by: string;
  paid_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
};

export type BusinessInvoiceNotificationRecord = {
  id: string;
  invoice_id: string;
  business_id: string;
  recipient_user_id: string;
  event_type: InvoiceNotificationEventType;
  title: string;
  message: string;
  is_acknowledged: boolean;
  acknowledged_at: string | null;
  acknowledged_by: string | null;
  created_at: string;
};

export function validateInvoicePdfUrl(value: string) {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    throw new Error("Invoice PDF URL is required.");
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(normalizedValue);
  } catch {
    throw new Error("Invoice PDF URL must be a valid external URL.");
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error("Invoice PDF URL must use http or https.");
  }

  return parsedUrl.toString();
}

export function normalizeInvoiceNumber(value: string) {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    throw new Error("Invoice number is required.");
  }

  return normalizedValue;
}

export function normalizeInvoiceDescription(value: string) {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    throw new Error("Invoice description is required.");
  }

  return normalizedValue;
}

export function normalizeInvoiceCurrency(value: string) {
  const normalizedValue = value.trim().toUpperCase();

  if (!normalizedValue) {
    throw new Error("Currency is required.");
  }

  if (normalizedValue.length > 8) {
    throw new Error("Currency must be 8 characters or fewer.");
  }

  return normalizedValue;
}

export function normalizeInvoiceAmount(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error("Invoice amount must be a valid positive number.");
  }

  return Number(value.toFixed(2));
}

export function validateInvoiceDates(issueDate: string, dueDate?: string | null) {
  if (!issueDate) {
    throw new Error("Issue date is required.");
  }

  if (dueDate && dueDate < issueDate) {
    throw new Error("Due date cannot be earlier than the issue date.");
  }
}