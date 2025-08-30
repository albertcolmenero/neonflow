import { ExpenseForm } from '@/components/forms/expense-form';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';

export default function CreateExpensePage() {
  return (
    <DashboardLayout
      breadcrumbs={[
        { title: "Dashboard", href: "/dashboard" },
        { title: "Expenses", href: "/expenses" },
        { title: "Log Expense" }
      ]}
    >
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Log New Expense</h1>
          <p className="mt-2 text-gray-600">
            Record your business expenses with automatic tax deduction calculations.
          </p>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <ExpenseForm />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
