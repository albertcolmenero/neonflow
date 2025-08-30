import { InvoiceForm } from '@/components/forms/invoice-form';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';

export default function CreateInvoicePage() {
  return (
    <DashboardLayout
      breadcrumbs={[
        { title: "Dashboard", href: "/dashboard" },
        { title: "Invoices", href: "/invoices" },
        { title: "Create Invoice" }
      ]}
    >
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Invoice</h1>
          <p className="mt-2 text-gray-600">
            Fill out the form below to create a professional invoice for your client.
          </p>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <InvoiceForm />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
