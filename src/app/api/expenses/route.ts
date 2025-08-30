import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';

// Expense creation schema
const createExpenseSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().default('USD'),
  category: z.enum([
    'TRAVEL_FLIGHTS', 'TRAVEL_MILEAGE', 'TRAVEL_LODGING', 'TRAVEL_MEALS',
    'OFFICE_RENT', 'OFFICE_UTILITIES', 'OFFICE_EQUIPMENT', 'OFFICE_SUPPLIES',
    'OFFICE_SOFTWARE', 'OFFICE_INTERNET', 'MARKETING_ADVERTISING', 'MARKETING_EVENTS',
    'PROFESSIONAL_FEES', 'PROFESSIONAL_TRAINING', 'PROFESSIONAL_LICENCES',
    'INSURANCE_HEALTH', 'INSURANCE_BUSINESS', 'INSURANCE_LIABILITY',
    'VEHICLE_LEASE', 'VEHICLE_MAINTENANCE', 'VEHICLE_FUEL', 'HOME_OFFICE', 'MISCELLANEOUS'
  ]),
  description: z.string().min(1, 'Description is required'),
  vendor: z.string().optional(),
  location: z.string().optional(),
  expenseDate: z.string().transform((str) => new Date(str)),
  isTaxDeductible: z.boolean().default(true),
  deductionPercentage: z.number().min(0).max(100).default(100),
  notes: z.string().optional(),
  tags: z.array(z.string()).default([]),
  // Mileage specific fields
  mileage: z.object({
    startingLocation: z.string(),
    endingLocation: z.string(),
    miles: z.number().positive(),
    purpose: z.string().min(1, 'Business purpose is required for mileage'),
    roundTrip: z.boolean().default(false),
  }).optional(),
});

// GET /api/expenses - List expenses
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const category = searchParams.get('category');
    const vendor = searchParams.get('vendor');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Build where clause
    const where: Record<string, unknown> = {};
    if (category) {
      where.category = category;
    }
    if (vendor) {
      where.vendor = {
        contains: vendor,
        mode: 'insensitive'
      };
    }
    if (startDate || endDate) {
      where.expenseDate = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (startDate) (where.expenseDate as any).gte = new Date(startDate);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (endDate) (where.expenseDate as any).lte = new Date(endDate);
    }

    // For now, use a demo user ID since auth is disabled
    // In production, this would come from the authenticated user
    const DEMO_USER_ID = 'demo-user-id';

    // Ensure demo user exists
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

    const userId = user.id;

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where: {
          ...where,
          userId,
        },
        include: {
          mileage: true,
          attachments: true,
        },
        orderBy: { expenseDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.expense.count({
        where: {
          ...where,
          userId,
        }
      })
    ]);

    return NextResponse.json({
      success: true,
      data: expenses,
      pagination: {
        page,
        limit,
        total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      }
    });
  } catch (error) {
    console.error('GET /api/expenses error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch expenses' },
      { status: 500 }
    );
  }
}

// POST /api/expenses - Create expense
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request data
    const validatedData = createExpenseSchema.parse(body);

    // For now, use a demo user ID since auth is disabled
    // In production, this would come from the authenticated user
    const DEMO_USER_ID = 'demo-user-id';

    // Ensure demo user exists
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

    const userId = user.id;

    // Calculate deductible amount
    const deductibleAmount = validatedData.amount * (validatedData.deductionPercentage / 100);

    // Handle mileage calculation if category is TRAVEL_MILEAGE
    let mileageData = null;
    if (validatedData.category === 'TRAVEL_MILEAGE' && validatedData.mileage) {
      const IRS_RATE = 0.67; // 2024 IRS standard mileage rate
      const calculatedMiles = validatedData.mileage.roundTrip
        ? validatedData.mileage.miles * 2
        : validatedData.mileage.miles;

      mileageData = {
        startingLocation: validatedData.mileage.startingLocation,
        endingLocation: validatedData.mileage.endingLocation,
        miles: calculatedMiles,
        rate: IRS_RATE,
        purpose: validatedData.mileage.purpose,
        roundTrip: validatedData.mileage.roundTrip,
      };

      // Override the amount with calculated mileage deduction
      validatedData.amount = calculatedMiles * IRS_RATE;
    }

    // Create expense with mileage if applicable
    const expense = await prisma.$transaction(async (tx) => {
      const newExpense = await tx.expense.create({
        data: {
          userId,
          amount: validatedData.amount,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          currency: validatedData.currency as any,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          category: validatedData.category as any,
          description: validatedData.description,
          vendor: validatedData.vendor,
          location: validatedData.location,
          expenseDate: validatedData.expenseDate,
          isTaxDeductible: validatedData.isTaxDeductible,
          deductionPercentage: validatedData.deductionPercentage,
          notes: validatedData.notes,
          tags: validatedData.tags,
        },
      });

      // Create mileage record if applicable
      if (mileageData) {
        await tx.miles.create({
          data: {
            ...mileageData,
            expenseId: newExpense.id,
          },
        });
      }

      // Fetch the complete expense with mileage
      return tx.expense.findUnique({
        where: { id: newExpense.id },
        include: {
          mileage: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      data: expense,
      message: 'Expense created successfully'
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/expenses error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        details: error.issues
      }, { status: 400 });
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create expense' },
      { status: 500 }
    );
  }
}
