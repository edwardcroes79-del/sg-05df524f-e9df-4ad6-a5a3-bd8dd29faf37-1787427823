import { supabase } from "@/integrations/supabase/client";
import type {
  BusinessInvoiceNotificationRecord,
  BusinessInvoiceRecord,
  InvoiceFormInput,
} from "@/lib/invoices";

export type InvoiceBusinessOption = {
  id: string;
  business_name: string;
};

export type AdminInvoiceRecord = BusinessInvoiceRecord & {
  businesses?: InvoiceBusinessOption | null;
};

export type AdminInvoicesResponse = {
  invoices: AdminInvoiceRecord[];
  businesses: InvoiceBusinessOption[];
};

export type BusinessInvoicesResponse = {
  invoices: BusinessInvoiceRecord[];
  notifications: BusinessInvoiceNotificationRecord[];
  unreadCount: number;
  showNewIndicator: boolean;
};

async function getAuthorizedHeaders() {
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;

  if (!accessToken) {
    throw new Error("You must be signed in to access invoices.");
  }

  return {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const payload = await response.json();

  if (!response.ok || payload.success === false) {
    throw new Error(payload.error || "Invoice request failed.");
  }

  return payload as T;
}

export async function fetchAdminInvoices() {
  const response = await fetch("/api/admin/invoices", {
    headers: await getAuthorizedHeaders(),
  });

  const payload = await parseJsonResponse<{
    success: true;
    invoices: AdminInvoiceRecord[];
    businesses: InvoiceBusinessOption[];
  }>(response);

  return {
    invoices: payload.invoices,
    businesses: payload.businesses,
  } satisfies AdminInvoicesResponse;
}

export async function createAdminInvoice(input: InvoiceFormInput) {
  const response = await fetch("/api/admin/invoices", {
    method: "POST",
    headers: await getAuthorizedHeaders(),
    body: JSON.stringify(input),
  });

  return parseJsonResponse<{ success: true; invoice: AdminInvoiceRecord }>(response);
}

export async function updateAdminInvoice(invoiceId: string, input: InvoiceFormInput) {
  const response = await fetch("/api/admin/invoices", {
    method: "POST",
    headers: await getAuthorizedHeaders(),
    body: JSON.stringify({
      action: "update",
      invoiceId,
      ...input,
    }),
  });

  return parseJsonResponse<{ success: true; invoice: AdminInvoiceRecord }>(response);
}

export async function markAdminInvoicePaid(invoiceId: string) {
  const response = await fetch("/api/admin/invoices", {
    method: "POST",
    headers: await getAuthorizedHeaders(),
    body: JSON.stringify({
      action: "mark_paid",
      invoiceId,
    }),
  });

  return parseJsonResponse<{ success: true; invoice: AdminInvoiceRecord }>(response);
}

export async function cancelAdminInvoice(invoiceId: string) {
  const response = await fetch("/api/admin/invoices", {
    method: "POST",
    headers: await getAuthorizedHeaders(),
    body: JSON.stringify({
      action: "cancel",
      invoiceId,
    }),
  });

  return parseJsonResponse<{ success: true; invoice: AdminInvoiceRecord }>(response);
}

export async function fetchBusinessInvoices() {
  const response = await fetch("/api/business/invoices", {
    headers: await getAuthorizedHeaders(),
  });

  const payload = await parseJsonResponse<{
    success: true;
    invoices: BusinessInvoiceRecord[];
    notifications: BusinessInvoiceNotificationRecord[];
    unreadCount: number;
    showNewIndicator: boolean;
  }>(response);

  return {
    invoices: payload.invoices,
    notifications: payload.notifications,
    unreadCount: payload.unreadCount,
    showNewIndicator: payload.showNewIndicator,
  } satisfies BusinessInvoicesResponse;
}

export async function acknowledgeBusinessInvoiceNotification(notificationId: string) {
  const response = await fetch("/api/business/invoices", {
    method: "POST",
    headers: await getAuthorizedHeaders(),
    body: JSON.stringify({
      action: "acknowledge_notification",
      notificationId,
    }),
  });

  return parseJsonResponse<{ success: true }>(response);
}

export async function markBusinessInvoiceDiscovered() {
  const response = await fetch("/api/business/invoices", {
    method: "POST",
    headers: await getAuthorizedHeaders(),
    body: JSON.stringify({
      action: "mark_discovered",
    }),
  });

  return parseJsonResponse<{ success: true }>(response);
}