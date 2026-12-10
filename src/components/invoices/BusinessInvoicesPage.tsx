import { useEffect, useState } from "react";
import { ExternalLink, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import type { BusinessInvoiceNotificationRecord, BusinessInvoiceRecord } from "@/lib/invoices";
import { InvoiceNotificationsPanel } from "@/components/invoices/InvoiceNotificationsPanel";
import { InvoiceStatusBadge } from "@/components/invoices/InvoiceStatusBadge";
import {
  acknowledgeBusinessInvoiceNotification,
  fetchBusinessInvoices,
  markBusinessInvoiceDiscovered,
} from "@/services/invoiceService";

export function BusinessInvoicesPage() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<BusinessInvoiceRecord[]>([]);
  const [notifications, setNotifications] = useState<BusinessInvoiceNotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNewIndicator, setShowNewIndicator] = useState(false);
  const [loading, setLoading] = useState(true);
  const [acknowledgingId, setAcknowledgingId] = useState<string | null>(null);

  useEffect(() => {
    void loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    try {
      const data = await fetchBusinessInvoices();
      setInvoices(data.invoices);
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      setShowNewIndicator(data.showNewIndicator);

      if (data.showNewIndicator) {
        await markBusinessInvoiceDiscovered();
        setShowNewIndicator(false);
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("royalty-invoice-nav-refresh"));
      }
    } catch (error) {
      toast({
        title: "Could not load invoices",
        description: error instanceof Error ? error.message : "Unexpected invoice error.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleAcknowledge(notificationId: string) {
    setAcknowledgingId(notificationId);

    try {
      await acknowledgeBusinessInvoiceNotification(notificationId);
      await loadData();
    } catch (error) {
      toast({
        title: "Could not update notification",
        description: error instanceof Error ? error.message : "Unexpected invoice error.",
        variant: "destructive",
      });
    } finally {
      setAcknowledgingId(null);
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <FileText className="h-6 w-6 text-primary" />
            Invoices
            {unreadCount > 0 ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                {unreadCount}
              </span>
            ) : null}
            {showNewIndicator ? (
              <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                NEW
              </span>
            ) : null}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            View and download invoices assigned to your business. Acknowledging an alert does not change payment status.
          </p>
        </CardContent>
      </Card>

      <InvoiceNotificationsPanel
        notifications={notifications}
        invoices={invoices}
        acknowledgingId={acknowledgingId}
        onAcknowledge={(notificationId) => void handleAcknowledge(notificationId)}
      />

      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading invoices...
            </div>
          ) : invoices.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
              No invoices have been assigned to this business yet.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Issue</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell>
                      <div className="font-medium">{invoice.invoice_number}</div>
                      <div className="text-xs text-muted-foreground">{invoice.description}</div>
                    </TableCell>
                    <TableCell>{invoice.currency} {Number(invoice.amount).toFixed(2)}</TableCell>
                    <TableCell>{invoice.issue_date}</TableCell>
                    <TableCell>{invoice.due_date || "—"}</TableCell>
                    <TableCell><InvoiceStatusBadge status={invoice.status} /></TableCell>
                    <TableCell className="text-right">
                      <a href={invoice.pdf_url} target="_blank" rel="noreferrer">
                        <Button type="button" size="sm" variant="outline">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          View / Download Invoice
                        </Button>
                      </a>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}