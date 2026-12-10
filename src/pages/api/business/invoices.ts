import type { NextApiRequest, NextApiResponse } from "next";
import { requireBusinessInvoiceAccess } from "@/lib/server/businessInvoiceAccess";
import {
  acknowledgeInvoiceNotification,
  getInvoiceFeatureDiscovery,
  listBusinessInvoiceNotifications,
  listBusinessInvoices,
  markInvoiceFeatureDiscovered,
} from "@/lib/server/invoiceRepository";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const access = await requireBusinessInvoiceAccess(req);

    if (req.method === "GET") {
      const [invoices, notifications, hasDiscoveredInvoices] = await Promise.all([
        listBusinessInvoices(access.businessId),
        listBusinessInvoiceNotifications(access.userId, access.businessId),
        getInvoiceFeatureDiscovery(access.userId),
      ]);

      const unreadCount = notifications.filter((notification) => !notification.is_acknowledged).length;

      return res.status(200).json({
        success: true,
        invoices,
        notifications,
        unreadCount,
        showNewIndicator: !hasDiscoveredInvoices,
      });
    }

    if (req.method === "POST") {
      const action = String(req.body?.action || "");

      if (action === "acknowledge_notification") {
        const notificationId = String(req.body?.notificationId || "");
        if (!notificationId) {
          return res.status(400).json({ success: false, error: "Notification ID is required." });
        }

        const notification = await acknowledgeInvoiceNotification(notificationId, access.userId);
        return res.status(200).json({ success: true, notification });
      }

      if (action === "mark_discovered") {
        await markInvoiceFeatureDiscovered(access.userId);
        return res.status(200).json({ success: true });
      }

      return res.status(400).json({ success: false, error: "Unsupported business invoice action." });
    }

    return res.status(405).json({ success: false, error: "Method not allowed." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected business invoice API error";
    const status = message === "Not authenticated" ? 401 : message.includes("access required") ? 403 : 400;
    return res.status(status).json({ success: false, error: message });
  }
}