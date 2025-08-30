import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { format } from 'date-fns';

// Helper function to get demo user
async function getDemoUser() {
  const DEMO_USER_ID = 'demo-user-id';

  let user = await prisma.user.findUnique({
    where: { id: DEMO_USER_ID }
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        id: DEMO_USER_ID,
        clerkId: 'demo-clerk-id',
        email: 'demo@neonflow.com',
        firstName: 'Demo',
        lastName: 'User',
        businessName: 'NeonFlow Demo',
        defaultCurrency: 'USD',
      }
    });
  }

  return user;
}

// Generate financial summary report
async function generateFinancialSummary(startDate: Date, endDate: Date) {
  const user = await getDemoUser();

  // Get all invoices in date range
  const invoices = await prisma.invoice.findMany({
    where: {
      userId: user.id,
      issueDate: {
        gte: startDate,
        lte: endDate,
      }
    },
    include: {
      items: true,
    },
  });

  // Get all expenses in date range
  const expenses = await prisma.expense.findMany({
    where: {
      userId: user.id,
      expenseDate: {
        gte: startDate,
        lte: endDate,
      }
    },
    include: {
      mileage: true,
    },
  });

  // Calculate totals
  const totalRevenue = invoices.reduce((sum, invoice) => sum + Number(invoice.total), 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const taxDeductibleExpenses = expenses
    .filter(expense => expense.isTaxDeductible)
    .reduce((sum, expense) => sum + (Number(expense.amount) * Number(expense.deductionPercentage) / 100), 0);
  const netProfit = totalRevenue - totalExpenses;

  // Group expenses by category
  const expensesByCategory = expenses.reduce((acc, expense) => {
    const category = expense.category.replace('TRAVEL_', '').replace('OFFICE_', '').replace('MARKETING_', '').replace('PROFESSIONAL_', '').replace('INSURANCE_', '').replace('VEHICLE_', '');
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += Number(expense.amount);
    return acc;
  }, {} as Record<string, number>);

  return {
    period: {
      startDate: format(startDate, 'yyyy-MM-dd'),
      endDate: format(endDate, 'yyyy-MM-dd'),
    },
    summary: {
      totalRevenue,
      totalExpenses,
      taxDeductibleExpenses,
      netProfit,
      invoiceCount: invoices.length,
      expenseCount: expenses.length,
    },
    invoices: invoices.map(invoice => ({
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      clientName: invoice.clientName,
      total: Number(invoice.total),
      currency: invoice.currency.toString(),
      status: invoice.status.toString(),
      issueDate: format(invoice.issueDate, 'yyyy-MM-dd'),
    })),
    expenses: expenses.map(expense => ({
      id: expense.id,
      description: expense.description,
      category: expense.category.toString(),
      amount: Number(expense.amount),
      currency: expense.currency,
      isTaxDeductible: expense.isTaxDeductible,
      expenseDate: format(expense.expenseDate, 'yyyy-MM-dd'),
    })),
    expensesByCategory,
  };
}

// Generate tax deduction report
async function generateTaxReport(year: number) {
  const user = await getDemoUser();
  const startDate = new Date(year, 0, 1); // January 1st
  const endDate = new Date(year, 11, 31); // December 31st

  const expenses = await prisma.expense.findMany({
    where: {
      userId: user.id,
      expenseDate: {
        gte: startDate,
        lte: endDate,
      },
      isTaxDeductible: true,
    },
    include: {
      mileage: true,
    },
    orderBy: {
      expenseDate: 'asc',
    },
  });

  const totalDeductible = expenses.reduce((sum, expense) =>
    sum + (Number(expense.amount) * Number(expense.deductionPercentage) / 100), 0
  );

  // Group by quarter
  const quarterlyData = expenses.reduce((acc, expense) => {
    const quarter = Math.floor(expense.expenseDate.getMonth() / 3) + 1;
    const quarterKey = `Q${quarter}`;

    if (!acc[quarterKey]) {
      acc[quarterKey] = {
        expenses: [],
        total: 0,
      };
    }

    acc[quarterKey].expenses.push({
      id: expense.id,
      description: expense.description,
      category: expense.category.toString(),
      amount: Number(expense.amount),
      deductionPercentage: Number(expense.deductionPercentage),
      deductibleAmount: Number(expense.amount) * Number(expense.deductionPercentage) / 100,
      expenseDate: format(expense.expenseDate, 'yyyy-MM-dd'),
    });

    acc[quarterKey].total += Number(expense.amount) * Number(expense.deductionPercentage) / 100;

    return acc;
  }, {} as Record<string, { expenses: Array<{ id: string; description: string; category: string; amount: number; deductionPercentage: number; deductibleAmount: number; expenseDate: string }>, total: number }>);

  return {
    year,
    totalDeductible,
    quarterlyData,
    expenseCount: expenses.length,
  };
}

// GET /api/reports - Generate reports
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get('type');
    const format = searchParams.get('format') || 'json';

    if (reportType === 'financial-summary') {
      const startDate = searchParams.get('startDate');
      const endDate = searchParams.get('endDate');

      if (!startDate || !endDate) {
        return NextResponse.json({
          success: false,
          error: 'startDate and endDate are required for financial summary'
        }, { status: 400 });
      }

      const report = await generateFinancialSummary(
        new Date(startDate),
        new Date(endDate)
      );

      if (format === 'csv') {
        // Generate CSV format
        const csvContent = generateFinancialCSV(report);
        return new NextResponse(csvContent, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': 'attachment; filename="financial-summary.csv"'
          }
        });
      }

      return NextResponse.json({
        success: true,
        data: report
      });
    }

    if (reportType === 'tax-report') {
      const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString());

      const report = await generateTaxReport(year);

      if (format === 'csv') {
        const csvContent = generateTaxCSV(report);
        return new NextResponse(csvContent, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': 'attachment; filename="tax-report.csv"'
          }
        });
      }

      return NextResponse.json({
        success: true,
        data: report
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Invalid report type. Use "financial-summary" or "tax-report"'
    }, { status: 400 });

  } catch (error) {
    console.error('Reports API error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to generate report'
    }, { status: 500 });
  }
}

// Helper function to generate CSV for financial summary
function generateFinancialCSV(report: {
  period: { startDate: string; endDate: string };
  summary: { totalRevenue: number; totalExpenses: number; taxDeductibleExpenses: number; netProfit: number; invoiceCount: number; expenseCount: number };
  invoices: Array<{ id: string; invoiceNumber: string; clientName: string; total: number; currency: string; status: string; issueDate: string }>;
  expenses: Array<{ id: string; description: string; category: string; amount: number; currency: string; isTaxDeductible: boolean; expenseDate: string }>;
  expensesByCategory: Record<string, number>;
}): string {
  let csv = 'Financial Summary Report\n';
  csv += `Period: ${report.period.startDate} to ${report.period.endDate}\n\n`;

  csv += 'Summary\n';
  csv += `Total Revenue,${report.summary.totalRevenue}\n`;
  csv += `Total Expenses,${report.summary.totalExpenses}\n`;
  csv += `Tax Deductible Expenses,${report.summary.taxDeductibleExpenses}\n`;
  csv += `Net Profit,${report.summary.netProfit}\n\n`;

  csv += 'Invoices\n';
  csv += 'Invoice Number,Client,Total,Currency,Status,Issue Date\n';
  report.invoices.forEach((invoice) => {
    csv += `${invoice.invoiceNumber},${invoice.clientName},${invoice.total},${invoice.currency},${invoice.status},${invoice.issueDate}\n`;
  });

  csv += '\nExpenses\n';
  csv += 'Description,Category,Amount,Currency,Tax Deductible,Date\n';
  report.expenses.forEach((expense) => {
    csv += `${expense.description},${expense.category},${expense.amount},${expense.currency},${expense.isTaxDeductible},${expense.expenseDate}\n`;
  });

  return csv;
}

// Helper function to generate CSV for tax report
function generateTaxCSV(report: {
  year: number;
  totalDeductible: number;
  quarterlyData: Record<string, { expenses: Array<{ id: string; description: string; category: string; amount: number; deductionPercentage: number; deductibleAmount: number; expenseDate: string }>; total: number }>;
  expenseCount: number;
}): string {
  let csv = `Tax Deduction Report - ${report.year}\n`;
  csv += `Total Deductible Amount: ${report.totalDeductible}\n\n`;

  Object.entries(report.quarterlyData).forEach(([quarter, data]) => {
    csv += `${quarter} Expenses\n`;
    csv += 'Description,Category,Amount,Deduction %,Deductible Amount,Date\n';

    data.expenses.forEach((expense) => {
      csv += `${expense.description},${expense.category},${expense.amount},${expense.deductionPercentage}%,${expense.deductibleAmount},${expense.expenseDate}\n`;
    });

    csv += `Quarter Total,,${data.total},,\n\n`;
  });

  return csv;
}
