import type { NextApiRequest, NextApiResponse } from "next";
import { requireInvoiceSuperAdminAccess } from "@/lib/server/invoiceAdminAccess";
import { createInvoice, listInvoiceBusinesses, listInvoices, updateInvoice, updateInvoiceStatus } from "@/lib/server/invoiceRepository";
import type { InvoiceFormInput, InvoiceStatus } from "@/lib/invoices";

type CreateInvoiceRequestBody = { action?: "create" } & InvoiceFormInput;
type UpdateInvoiceRequestBody = { action: "update"; invoiceId: string } & InvoiceFormInput;
type MarkPaidInvoiceRequestBody = { action: "mark_paid"; invoiceId: string };
type CancelInvoiceRequestBody = { action: "cancel"; invoiceId: string };

type InvoiceAdminRequestBody =
  | CreateInvoiceRequestBody
  | UpdateInvoiceRequestBody
  | MarkPaidInvoiceRequestBody
  | CancelInvoiceRequestBody;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const adminContext = await requireInvoiceSuperAdminAccess(req);

    if (req.method === "GET") {
      const [invoices, businesses] = await Promise.all([
        listInvoices({
          businessId: typeof req.query.businessId === "string" ? req.query.businessId : "",
          status: typeof req.query.status === "string" ? (req.query.status as InvoiceStatus) : "",
          search: typeof req.query.search === "string" ? req.query.search : "",
          issueDateFrom: typeof req.query.issueDateFrom === "string" ? req.query.issueDateFrom : "",
          issueDateTo: typeof req.query.issueDateTo === "string" ? req.query.issueDateTo : "",
        }),
        listInvoiceBusinesses(),
      ]);

      return res.status(200).json({ success: true, invoices, businesses });
    }

    if (req.method === "POST") {
      const body = req.body as InvoiceAdminRequestBody;
      const action = body.action || "create";

      if (action === "create") {
        const createBody = body as CreateInvoiceRequestBody;
        const invoice = await createInvoice(createBody, adminContext.userId);
        return res.status(200).json({ success: true, invoice });
      }

      if (action === "update") {
        const updateBody = body as UpdateInvoiceRequestBody;
        const invoice = await updateInvoice(updateBody.invoiceId, updateBody, adminContext.userId);
        return res.status(200).json({ success: true, invoice });
      }

      if (action === "mark_paid") {
        const markPaidBody = body as MarkPaidInvoiceRequestBody;
        const invoice = await updateInvoiceStatus(markPaidBody.invoiceId, "paid", adminContext.userId);
        return res.status(200).json({ success: true, invoice });
      }

      if (action === "cancel") {
        const cancelBody = body as CancelInvoiceRequestBody;
        const invoice = await updateInvoiceStatus(cancelBody.invoiceId, "cancelled", adminContext.userId);
        return res.status(200).json({ success: true, invoice });
      }

      return res.status(400).json({ success: false, error: "Unsupported invoice action." });
    }

    return res.status(405).json({ success: false, error: "Method not allowed." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected invoice API error";
    const status = message === "Not authenticated" ? 401 : message.includes("Super Admin access required") ? 403 : 400;
    return res.status(status).json({ success: false, error: message });
  }
}