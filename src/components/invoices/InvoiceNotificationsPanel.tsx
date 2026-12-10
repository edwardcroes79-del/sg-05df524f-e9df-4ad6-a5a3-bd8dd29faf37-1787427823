import { Bell, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BusinessInvoiceNotificationRecord, BusinessInvoiceRecord } from "@/lib/invoices";

type InvoiceNotificationsPanelProps = {
  notifications: BusinessInvoiceNotificationRecord[];
  invoices: BusinessInvoiceRecord[];
  acknowledgingId: string | null;
  onAcknowledge: (notificationId: string) => void;
};

function findInvoice(invoices: BusinessInvoiceRecord[], invoiceId: string) {
  return invoices.find((invoice) => invoice.id === invoiceId) ?? null;
}

export function InvoiceNotificationsPanel({
  notifications,
  invoices,
  acknowledgingId,
  onAcknowledge,
}: InvoiceNotificationsPanelProps) {
  if (notifications.length === 0) {
    return null;
  }

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Bell className="h-5 w-5 text-primary" />
          New Invoice Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {notifications.map((notification) => {
          const invoice = findInvoice(invoices, notification.invoice_id);

          return (
            <div
              key={notification.id}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                  <p className="font-medium text-foreground">{notification.title}</p>
                  <p className="text-sm text-muted-foreground">{notification.message}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(notification.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {invoice ? (
                    <a
                      href={invoice.pdf_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button type="button" variant="outline" size="sm">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Invoice
                      </Button>
                    </a>
                  ) : null}

                  {!notification.is_acknowledged ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onAcknowledge(notification.id)}
                      disabled={acknowledgingId === notification.id}
                    >
                      {acknowledgingId === notification.id ? "Updating..." : "Acknowledge"}
                    </Button>
                  ) : (
                    <Button type="button" size="sm" variant="secondary" disabled>
                      Acknowledged
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}