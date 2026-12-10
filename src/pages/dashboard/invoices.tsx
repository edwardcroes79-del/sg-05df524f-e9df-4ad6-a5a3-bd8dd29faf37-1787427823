import { BusinessInvoicesPage } from "@/components/invoices/BusinessInvoicesPage";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";

export default function DashboardInvoicesRoute() {
  return (
    <DashboardLayout>
      <BusinessInvoicesPage />
    </DashboardLayout>
  );
}