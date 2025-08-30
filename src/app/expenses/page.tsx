'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { Plus, DollarSign, Receipt, TrendingUp, Calendar } from 'lucide-react';

interface Expense {
  id: string;
  amount: number;
  currency: string;
  category: string;
  description: string;
  vendor?: string;
  location?: string;
  expenseDate: string;
  isTaxDeductible: boolean;
  deductionPercentage: number;
  tags: string[];
  mileage?: {
    miles: number;
    rate: number;
    purpose: string;
  };
}

const categoryLabels: Record<string, string> = {
  TRAVEL_FLIGHTS: 'Flights',
  TRAVEL_MILEAGE: 'Mileage',
  TRAVEL_LODGING: 'Lodging',
  TRAVEL_MEALS: 'Meals',
  OFFICE_RENT: 'Office Rent',
  OFFICE_UTILITIES: 'Utilities',
  OFFICE_EQUIPMENT: 'Equipment',
  OFFICE_SUPPLIES: 'Supplies',
  OFFICE_SOFTWARE: 'Software',
  OFFICE_INTERNET: 'Internet',
  MARKETING_ADVERTISING: 'Advertising',
  MARKETING_EVENTS: 'Events',
  PROFESSIONAL_FEES: 'Professional Fees',
  PROFESSIONAL_TRAINING: 'Training',
  PROFESSIONAL_LICENCES: 'Licenses',
  INSURANCE_HEALTH: 'Health Insurance',
  INSURANCE_BUSINESS: 'Business Insurance',
  INSURANCE_LIABILITY: 'Liability Insurance',
  VEHICLE_LEASE: 'Vehicle Lease',
  VEHICLE_MAINTENANCE: 'Maintenance',
  VEHICLE_FUEL: 'Fuel',
  HOME_OFFICE: 'Home Office',
  MISCELLANEOUS: 'Miscellaneous',
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    category: '',
    vendor: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchExpenses();
  }, [filters]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();

      if (filters.category) queryParams.append('category', filters.category);
      if (filters.vendor) queryParams.append('vendor', filters.vendor);
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);

      const response = await fetch(`/api/expenses?${queryParams}`);
      const result = await response.json();

      if (result.success) {
        setExpenses(result.data);
      } else {
        setError(result.error || 'Failed to fetch expenses');
      }
    } catch (err) {
      setError('An error occurred while fetching expenses');
      console.error('Error fetching expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCategoryBadgeVariant = (category: string) => {
    if (category.startsWith('TRAVEL_')) return 'default'; // blue
    if (category.startsWith('OFFICE_')) return 'secondary'; // gray
    if (category.startsWith('MARKETING_')) return 'outline'; // outlined
    if (category.startsWith('PROFESSIONAL_')) return 'destructive'; // red
    return 'outline';
  };

  const calculateTotalExpenses = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  };

  const calculateDeductibleTotal = () => {
    return expenses
      .filter(expense => expense.isTaxDeductible)
      .reduce((total, expense) => total + (expense.amount * expense.deductionPercentage / 100), 0);
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      vendor: '',
      startDate: '',
      endDate: '',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      breadcrumbs={[
        { title: "Dashboard", href: "/dashboard" },
        { title: "Expenses" }
      ]}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Expenses</h1>
            <p className="mt-2 text-gray-600">
              Track your business expenses and maximize tax deductions.
            </p>
          </div>
          <Link href="/expenses/create">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Log Expense
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Receipt className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                  <p className="text-2xl font-bold text-gray-900">{expenses.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Amount</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(calculateTotalExpenses(), 'USD')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Tax Deductible</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(calculateDeductibleTotal(), 'USD')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">This Month</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {expenses.filter(exp => {
                      const expenseDate = new Date(exp.expenseDate);
                      const now = new Date();
                      return expenseDate.getMonth() === now.getMonth() &&
                             expenseDate.getFullYear() === now.getFullYear();
                    }).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="categoryFilter">Category</Label>
                <Select value={filters.category} onValueChange={(value) =>
                  setFilters(prev => ({ ...prev, category: value }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="vendorFilter">Vendor</Label>
                <Input
                  id="vendorFilter"
                  value={filters.vendor}
                  onChange={(e) => setFilters(prev => ({ ...prev, vendor: e.target.value }))}
                  placeholder="Search vendors..."
                />
              </div>

              <div>
                <Label htmlFor="startDateFilter">From Date</Label>
                <Input
                  id="startDateFilter"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="endDateFilter">To Date</Label>
                <Input
                  id="endDateFilter"
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-8">
            <p className="text-red-800">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchExpenses}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        )}

        {/* Expenses List */}
        {expenses.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses yet</h3>
              <p className="text-gray-600 mb-6">
                Start tracking your business expenses to maximize tax deductions.
              </p>
              <Link href="/expenses/create">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Log Your First Expense
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {expenses.map((expense) => (
              <Card key={expense.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {expense.description}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {expense.vendor && `${expense.vendor} • `}
                          {categoryLabels[expense.category] || expense.category}
                        </p>
                        {expense.location && (
                          <p className="text-sm text-gray-500">{expense.location}</p>
                        )}
                      </div>
                      <Badge variant={getCategoryBadgeVariant(expense.category)}>
                        {categoryLabels[expense.category] || expense.category}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(expense.amount, expense.currency)}
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatDate(expense.expenseDate)}
                      </p>
                      {expense.isTaxDeductible && (
                        <p className="text-sm text-green-600">
                          Deductible: {formatCurrency(
                            expense.amount * expense.deductionPercentage / 100,
                            expense.currency
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  {expense.mileage && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <h4 className="text-sm font-medium text-blue-900 mb-2">Mileage Details</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm text-blue-800">
                        <div>Miles: {expense.mileage.miles}</div>
                        <div>Rate: ${expense.mileage.rate}/mile</div>
                      </div>
                      <p className="text-sm text-blue-700 mt-1">
                        Purpose: {expense.mileage.purpose}
                      </p>
                    </div>
                  )}

                  {expense.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {expense.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      {expense.isTaxDeductible ? (
                        <span className="text-green-600">✓ Tax Deductible ({expense.deductionPercentage}%)</span>
                      ) : (
                        <span className="text-gray-500">Not tax deductible</span>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
