import { createServiceClient } from "@/lib/server/adminAuth";
import {
  INVOICE_FEATURE_KEY,
  normalizeInvoiceAmount,
  normalizeInvoiceCurrency,
  normalizeInvoiceDescription,
  normalizeInvoiceNumber,
  validateInvoiceDates,
  validateInvoicePdfUrl,
  type BusinessInvoiceNotificationRecord,
  type BusinessInvoiceRecord,
  type InvoiceFormInput,
  type InvoiceStatus,
} from "@/lib/invoices";

type InvoiceListFilters = {
  businessId?: string;
  status?: InvoiceStatus | "";
  search?: string;
  issueDateFrom?: string;
  issueDateTo?: string;
};

export async function listInvoiceBusinesses() {
  const admin = createServiceClient();
  const { data, error } = await admin
    .from("businesses")
    .select("id, business_name")
    .order("business_name", { ascending: true });

  if (error) {
    throw new Error("Could not load invoice businesses");
  }

  return data ?? [];
}

export async function listInvoices(filters: InvoiceListFilters = {}) {
  const admin = createServiceClient();

  let query = admin
    .from("business_invoices")
    .select(`
      *,
      businesses:business_id (
        id,
        business_name
      )
    `)
    .order("issue_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.businessId) {
    query = query.eq("business_id", filters.businessId);
  }

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.issueDateFrom) {
    query = query.gte("issue_date", filters.issueDateFrom);
  }

  if (filters.issueDateTo) {
    query = query.lte("issue_date", filters.issueDateTo);
  }

  if (filters.search?.trim()) {
    const term = filters.search.trim();
    query = query.or(`invoice_number.ilike.%${term}%,description.ilike.%${term}%`);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error("Could not load invoices");
  }

  return data ?? [];
}

export async function createInvoice(input: InvoiceFormInput, actorUserId: string) {
  const admin = createServiceClient();

  const payload = buildInvoicePayload(input);
  const { data: createdInvoice, error: insertError } = await admin
    .from("business_invoices")
    .insert({
      business_id: payload.business_id,
      invoice_number: payload.invoice_number,
      description: payload.description,
      amount: payload.amount,
      currency: payload.currency,
      issue_date: payload.issue_date,
      due_date: payload.due_date,
      pdf_url: payload.pdf_url,
      status: "pending",
      created_by: actorUserId,
      updated_by: actorUserId,
    })
    .select("*")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      throw new Error("This business already has an invoice with that number.");
    }
    throw new Error("Could not create invoice");
  }

  await createInvoiceNotifications(createdInvoice as BusinessInvoiceRecord);
  return createdInvoice;
}

export async function updateInvoice(invoiceId: string, input: InvoiceFormInput, actorUserId: string) {
  const admin = createServiceClient();
  const payload = buildInvoicePayload(input);

  const { data, error } = await admin
    .from("business_invoices")
    .update({
      business_id: payload.business_id,
      invoice_number: payload.invoice_number,
      description: payload.description,
      amount: payload.amount,
      currency: payload.currency,
      issue_date: payload.issue_date,
      due_date: payload.due_date,
      pdf_url: payload.pdf_url,
      updated_by: actorUserId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", invoiceId)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("This business already has an invoice with that number.");
    }
    throw new Error("Could not update invoice");
  }

  return data;
}

export async function updateInvoiceStatus(invoiceId: string, status: "paid" | "cancelled", actorUserId: string) {
  const admin = createServiceClient();
  const timestamp = new Date().toISOString();

  const updatePayload =
    status === "paid"
      ? { status, paid_at: timestamp, cancelled_at: null, updated_by: actorUserId, updated_at: timestamp }
      : { status, cancelled_at: timestamp, paid_at: null, updated_by: actorUserId, updated_at: timestamp };

  const { data, error } = await admin
    .from("business_invoices")
    .update(updatePayload)
    .eq("id", invoiceId)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Could not mark invoice as ${status}`);
  }

  return data;
}

export async function listBusinessInvoices(businessId: string) {
  const admin = createServiceClient();
  const { data, error } = await admin
    .from("business_invoices")
    .select("*")
    .eq("business_id", businessId)
    .order("issue_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Could not load business invoices");
  }

  return (data ?? []) as BusinessInvoiceRecord[];
}

export async function listBusinessInvoiceNotifications(userId: string, businessId: string) {
  const admin = createServiceClient();
  const { data, error } = await admin
    .from("business_invoice_notifications")
    .select("*")
    .eq("recipient_user_id", userId)
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Could not load invoice notifications");
  }

  return (data ?? []) as BusinessInvoiceNotificationRecord[];
}

export async function acknowledgeInvoiceNotification(notificationId: string, userId: string) {
  const admin = createServiceClient();
  const { data, error } = await admin
    .from("business_invoice_notifications")
    .update({
      is_acknowledged: true,
      acknowledged_at: new Date().toISOString(),
      acknowledged_by: userId,
    })
    .eq("id", notificationId)
    .eq("recipient_user_id", userId)
    .select("*")
    .single();

  if (error) {
    throw new Error("Could not acknowledge invoice notification");
  }

  return data;
}

export async function getInvoiceFeatureDiscovery(userId: string) {
  const admin = createServiceClient();
  const { data, error } = await admin
    .from("user_invoice_feature_discovery")
    .select("discovered_at")
    .eq("user_id", userId)
    .eq("feature_key", INVOICE_FEATURE_KEY)
    .maybeSingle();

  if (error) {
    throw new Error("Could not load invoice discovery state");
  }

  return Boolean(data?.discovered_at);
}

export async function markInvoiceFeatureDiscovered(userId: string) {
  const admin = createServiceClient();
  const timestamp = new Date().toISOString();

  const { error } = await admin
    .from("user_invoice_feature_discovery")
    .upsert({
      user_id: userId,
      feature_key: INVOICE_FEATURE_KEY,
      discovered_at: timestamp,
      updated_at: timestamp,
    }, { onConflict: "user_id,feature_key" });

  if (error) {
    throw new Error("Could not update invoice discovery state");
  }
}

function buildInvoicePayload(input: InvoiceFormInput) {
  const businessId = String(input.businessId || "").trim();
  if (!businessId) {
    throw new Error("Business is required.");
  }

  const invoiceNumber = normalizeInvoiceNumber(input.invoiceNumber);
  const description = normalizeInvoiceDescription(input.description);
  const amount = normalizeInvoiceAmount(Number(input.amount));
  const currency = normalizeInvoiceCurrency(input.currency);
  const issueDate = String(input.issueDate || "").trim();
  const dueDate = input.dueDate ? String(input.dueDate).trim() : null;
  const pdfUrl = validateInvoicePdfUrl(input.pdfUrl);

  validateInvoiceDates(issueDate, dueDate);

  return {
    business_id: businessId,
    invoice_number: invoiceNumber,
    description,
    amount,
    currency,
    issue_date: issueDate,
    due_date: dueDate || null,
    pdf_url: pdfUrl,
  };
}

async function createInvoiceNotifications(invoice: BusinessInvoiceRecord) {
  const admin = createServiceClient();

  const [ownerResult, businessUsersResult] = await Promise.all([
    admin
      .from("businesses")
      .select("owner_id, business_name")
      .eq("id", invoice.business_id)
      .maybeSingle(),
    admin
      .from("business_users")
      .select("user_id, role, status")
      .eq("business_id", invoice.business_id)
      .eq("status", "active")
      .in("role", ["owner", "admin", "corporate_admin"]),
  ]);

  if (ownerResult.error || businessUsersResult.error) {
    throw new Error("Could not prepare invoice notifications");
  }

  const businessName = ownerResult.data?.business_name || "Your business";
  const recipientIds = new Set<string>();

  if (ownerResult.data?.owner_id) {
    recipientIds.add(ownerResult.data.owner_id);
  }

  for (const membership of businessUsersResult.data ?? []) {
    if (membership.user_id) {
      recipientIds.add(membership.user_id);
    }
  }

  if (recipientIds.size === 0) {
    return;
  }

  const notifications = Array.from(recipientIds).map((recipientUserId) => ({
    invoice_id: invoice.id,
    business_id: invoice.business_id,
    recipient_user_id: recipientUserId,
    event_type: "invoice_created" as const,
    title: "New Invoice",
    message: `${businessName}: ${invoice.invoice_number} for ${invoice.currency} ${Number(invoice.amount).toFixed(2)}`,
  }));

  const { error } = await admin
    .from("business_invoice_notifications")
    .upsert(notifications, {
      onConflict: "invoice_id,event_type,recipient_user_id",
      ignoreDuplicates: true,
    });

  if (error) {
    throw new Error("Could not create invoice notifications");
  }
}