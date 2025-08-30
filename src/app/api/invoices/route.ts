import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';

// Invoice creation schema
const createInvoiceSchema = z.object({
  clientName: z.string().min(1, 'Client name is required'),
  clientEmail: z.string().email('Invalid email address'),
  clientPhone: z.string().optional(),
  clientAddress: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  currency: z.string().default('USD'),
  issueDate: z.string().transform((str) => new Date(str)),
  dueDate: z.string().transform((str) => new Date(str)),
  items: z.array(z.object({
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().positive('Quantity must be positive'),
    unitPrice: z.number().positive('Unit price must be positive'),
    discount: z.number().min(0).max(100).default(0),
  })).min(1, 'At least one item is required'),
  notes: z.string().optional(),
  terms: z.string().optional(),
});

// GET /api/invoices - List invoices
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const clientName = searchParams.get('clientName');

    // Build where clause
    const where: Record<string, unknown> = {};
    if (status) {
      where.status = status;
    }
    if (clientName) {
      where.clientName = {
        contains: clientName,
        mode: 'insensitive'
      };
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

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: {
          items: true,
          attachments: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.invoice.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: invoices,
      pagination: {
        page,
        limit,
        total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      }
    });
  } catch (error) {
    console.error('GET /api/invoices error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch invoices' },
      { status: 500 }
    );
  }
}

// POST /api/invoices - Create invoice
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request data
    const validatedData = createInvoiceSchema.parse(body);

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

    // Calculate totals
    const subtotal = validatedData.items.reduce((sum, item) => {
      const lineTotal = item.quantity * item.unitPrice;
      const discountAmount = lineTotal * (item.discount / 100);
      return sum + (lineTotal - discountAmount);
    }, 0);

    // For simplicity, we'll use a fixed tax rate of 0 for now
    const taxRate = 0;
    const taxAmount = 0;
    const discountAmount = 0;
    const total = subtotal + taxAmount - discountAmount;

    // Generate invoice number
    const invoiceCount = await prisma.invoice.count();
    const invoiceNumber = `INV-${String(invoiceCount + 1).padStart(4, '0')}`;

    // Create invoice with items in a transaction
    const invoice = await prisma.$transaction(async (tx) => {
      const newInvoice = await tx.invoice.create({
        data: {
          userId,
          invoiceNumber,
          clientName: validatedData.clientName,
          clientEmail: validatedData.clientEmail,
          clientPhone: validatedData.clientPhone,
          clientAddress: validatedData.clientAddress ? JSON.stringify(validatedData.clientAddress) : undefined,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          currency: validatedData.currency as any,
          issueDate: validatedData.issueDate,
          dueDate: validatedData.dueDate,
          subtotal,
          taxRate,
          taxAmount,
          discountAmount,
          total,
          notes: validatedData.notes,
          terms: validatedData.terms,
          status: 'DRAFT',
        },
      });

      // Create invoice items
      await tx.invoiceItem.createMany({
        data: validatedData.items.map((item, index) => ({
          invoiceId: newInvoice.id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount,
          lineTotal: item.quantity * item.unitPrice * (1 - item.discount / 100),
        })),
      });

      // Fetch the complete invoice with items
      return tx.invoice.findUnique({
        where: { id: newInvoice.id },
        include: {
          items: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      data: invoice,
      message: 'Invoice created successfully'
    }, { status: 201 });

  } catch (error) {
    console.error('POST /api/invoices error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        details: error.issues
      }, { status: 400 });
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create invoice' },
      { status: 500 }
    );
  }
}
