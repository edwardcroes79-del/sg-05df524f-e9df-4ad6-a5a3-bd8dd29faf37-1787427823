import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { InvoiceFormInput } from "@/lib/invoices";
import { InvoiceStatusBadge } from "@/components/invoices/InvoiceStatusBadge";
import {
  cancelAdminInvoice,
  createAdminInvoice,
  fetchAdminInvoices,
  markAdminInvoicePaid,
  updateAdminInvoice,
  type AdminInvoiceRecord,
  type InvoiceBusinessOption,
} from "@/services/invoiceService";

const EMPTY_FORM: InvoiceFormInput = {
  businessId: "",
  invoiceNumber: "",
  description: "",
  amount: 0,
  currency: "AWG",
  issueDate: "",
  dueDate: "",
  pdfUrl: "",
};

export function SuperAdminInvoicesPage() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<AdminInvoiceRecord[]>([]);
  const [businesses, setBusinesses] = useState<InvoiceBusinessOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [businessFilter, setBusinessFilter] = useState("all");
  const [issueDateFrom, setIssueDateFrom] = useState("");
  const [issueDateTo, setIssueDateTo] = useState("");
  const [form, setForm] = useState<InvoiceFormInput>(EMPTY_FORM);

  const visibleInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const businessName = invoice.businesses?.business_name?.toLowerCase() || "";
      const searchMatch =
        !search.trim() ||
        invoice.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
        businessName.includes(search.toLowerCase());

      const statusMatch = statusFilter === "all" || invoice.status === statusFilter;
      const businessMatch = businessFilter === "all" || invoice.business_id === businessFilter;
      const fromMatch = !issueDateFrom || invoice.issue_date >= issueDateFrom;
      const toMatch = !issueDateTo || invoice.issue_date <= issueDateTo;

      return searchMatch && statusMatch && businessMatch && fromMatch && toMatch;
    });
  }, [businessFilter, invoices, issueDateFrom, issueDateTo, search, statusFilter]);

  useEffect(() => {
    void loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    try {
      const data = await fetchAdminInvoices();
      setInvoices(data.invoices);
      setBusinesses(data.businesses);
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

  function startEdit(invoice: AdminInvoiceRecord) {
    setEditingInvoiceId(invoice.id);
    setForm({
      businessId: invoice.business_id,
      invoiceNumber: invoice.invoice_number,
      description: invoice.description,
      amount: Number(invoice.amount),
      currency: invoice.currency,
      issueDate: invoice.issue_date,
      dueDate: invoice.due_date || "",
      pdfUrl: invoice.pdf_url,
    });
  }

  function resetForm() {
    setEditingInvoiceId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit() {
    setSubmitting(true);

    try {
      if (editingInvoiceId) {
        await updateAdminInvoice(editingInvoiceId, form);
        toast({ title: "Invoice updated" });
      } else {
        await createAdminInvoice(form);
        toast({ title: "Invoice created" });
      }

      resetForm();
      await loadData();
    } catch (error) {
      toast({
        title: "Could not save invoice",
        description: error instanceof Error ? error.message : "Unexpected invoice error.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(invoiceId: string, action: "paid" | "cancelled") {
    try {
      if (action === "paid") {
        await markAdminInvoicePaid(invoiceId);
      } else {
        await cancelAdminInvoice(invoiceId);
      }

      toast({ title: `Invoice marked ${action}` });
      await loadData();
    } catch (error) {
      toast({
        title: "Could not update invoice",
        description: error instanceof Error ? error.message : "Unexpected invoice error.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-6">
        <div className="flex justify-end">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin">Back to Super Admin</Link>
          </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <FileText className="h-6 w-6 text-primary" />
              Invoice Management
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-2">
              <Label>Business</Label>
              <Select value={form.businessId} onValueChange={(value) => setForm((current) => ({ ...current, businessId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select business" />
                </SelectTrigger>
                <SelectContent>
                  {businesses.map((business) => (
                    <SelectItem key={business.id} value={business.id}>
                      {business.business_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Invoice Number</Label>
              <Input value={form.invoiceNumber} onChange={(event) => setForm((current) => ({ ...current, invoiceNumber: event.target.value }))} />
            </div>

            <div className="space-y-2">
              <Label>Amount</Label>
              <Input type="number" min="0" step="0.01" value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: Number(event.target.value) }))} />
            </div>

            <div className="space-y-2">
              <Label>Currency</Label>
              <Input value={form.currency} onChange={(event) => setForm((current) => ({ ...current, currency: event.target.value }))} />
            </div>

            <div className="space-y-2">
              <Label>Issue Date</Label>
              <Input type="date" value={form.issueDate} onChange={(event) => setForm((current) => ({ ...current, issueDate: event.target.value }))} />
            </div>

            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input type="date" value={form.dueDate || ""} onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>External PDF URL</Label>
              <Input value={form.pdfUrl} onChange={(event) => setForm((current) => ({ ...current, pdfUrl: event.target.value }))} />
            </div>

            <div className="space-y-2 md:col-span-2 xl:col-span-4">
              <Label>Description / Reference</Label>
              <Textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows={3} />
            </div>
          </CardContent>

          <CardContent className="flex flex-wrap gap-3 pt-0">
            <Button type="button" onClick={() => void handleSubmit()} disabled={submitting}>
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {editingInvoiceId ? "Update Invoice" : "Create Invoice"}
            </Button>
            {editingInvoiceId ? (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel Edit
              </Button>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoices</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <Input placeholder="Search invoice or business" value={search} onChange={(event) => setSearch(event.target.value)} />
            <Select value={businessFilter} onValueChange={setBusinessFilter}>
              <SelectTrigger><SelectValue placeholder="All businesses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All businesses</SelectItem>
                {businesses.map((business) => (
                  <SelectItem key={business.id} value={business.id}>{business.business_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" value={issueDateFrom} onChange={(event) => setIssueDateFrom(event.target.value)} />
            <Input type="date" value={issueDateTo} onChange={(event) => setIssueDateTo(event.target.value)} />
          </CardContent>
          <CardContent className="pt-0">
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading invoices...
              </div>
            ) : visibleInvoices.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                No invoices found for the current filters.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Issue</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell><div className="font-medium">{invoice.invoice_number}</div><div className="text-xs text-muted-foreground">{invoice.description}</div></TableCell>
                      <TableCell>{invoice.businesses?.business_name || "Unknown business"}</TableCell>
                      <TableCell>{invoice.currency} {Number(invoice.amount).toFixed(2)}</TableCell>
                      <TableCell>{invoice.issue_date}</TableCell>
                      <TableCell>{invoice.due_date || "—"}</TableCell>
                      <TableCell><InvoiceStatusBadge status={invoice.status} /></TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          <a href={invoice.pdf_url} target="_blank" rel="noreferrer">
                            <Button type="button" size="sm" variant="outline"><ExternalLink className="mr-2 h-4 w-4" />PDF</Button>
                          </a>
                          <Button type="button" size="sm" variant="outline" onClick={() => startEdit(invoice)}>Edit</Button>
                          {invoice.status === "pending" ? (
                            <>
                              <Button type="button" size="sm" onClick={() => void handleStatusChange(invoice.id, "paid")}>Mark Paid</Button>
                              <Button type="button" size="sm" variant="destructive" onClick={() => void handleStatusChange(invoice.id, "cancelled")}>Cancel</Button>
                            </>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}