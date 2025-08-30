// import { currentUser } from '@clerk/nextjs/server';
// import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function HomePage() {
  // Temporarily disabled auth for development
  // const user = await currentUser();
  // if (user) {
  //   redirect('/dashboard');
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-20">
          <div className="text-center">
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              Welcome to <span className="text-blue-600">NeonFlow</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Professional bookkeeping made simple for solo consultants.
              Create invoices, track expenses, and manage your finances with ease.
            </p>
            <div className="flex gap-4 justify-center">
              <Link
                href="/dashboard"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Enter Dashboard
              </Link>
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-blue-600 text-3xl mb-4">📄</div>
              <h3 className="text-xl font-semibold mb-2">Invoice Management</h3>
              <p className="text-gray-600">
                Create professional invoices with multi-currency support and automated PDF generation.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-blue-600 text-3xl mb-4">💰</div>
              <h3 className="text-xl font-semibold mb-2">Expense Tracking</h3>
              <p className="text-gray-600">
                Log expenses with automatic mileage calculations and receipt management.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-blue-600 text-3xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-2">Tax-Ready Reports</h3>
              <p className="text-gray-600">
                Generate detailed reports for tax preparation and financial insights.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
