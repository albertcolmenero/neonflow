# Coding Standards and Conventions

This document outlines the coding standards and conventions for the NeonFlow project. Following these standards ensures consistent, maintainable, and readable code across the team.

## Table of Contents
1. [General Principles](#general-principles)
2. [TypeScript Standards](#typescript-standards)
3. [React/Next.js Standards](#reactnextjs-standards)
4. [File and Directory Structure](#file-and-directory-structure)
5. [Naming Conventions](#naming-conventions)
6. [Code Style](#code-style)
7. [Database and API Standards](#database-and-api-standards)
8. [Testing Standards](#testing-standards)
9. [Documentation Standards](#documentation-standards)

## General Principles

### Code Quality
- **Readability First**: Code should be self-documenting and easy to understand
- **DRY Principle**: Don't Repeat Yourself - eliminate code duplication
- **Single Responsibility**: Each function/class should have one clear purpose
- **Fail Fast**: Validate inputs early and handle errors gracefully
- **Progressive Enhancement**: Start simple, add complexity only when needed

### Security
- **Input Validation**: Always validate and sanitize user inputs
- **Authentication Checks**: Verify user permissions before data access
- **Secure Defaults**: Use secure defaults and fail securely
- **Data Protection**: Never log sensitive information (passwords, tokens, PII)

## TypeScript Standards

### Type Definitions
```typescript
// ✅ Good: Explicit types for clarity
interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  createdAt: Date
}

// ✅ Good: Use union types for constrained values
type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE'

// ❌ Bad: Using any type
function processData(data: any) { /* ... */ }

// ✅ Good: Generic constraints
function processItems<T extends { id: string }>(items: T[]) { /* ... */ }
```

### Type Safety Rules
- **No `any` types**: Use specific types or `unknown` for truly unknown data
- **Strict null checks**: Enable `strictNullChecks` in TypeScript config
- **Interface over type**: Use interfaces for object shapes, types for unions/primitives
- **Generic constraints**: Use generics with proper constraints
- **Type guards**: Implement type guards for runtime type checking

## React/Next.js Standards

### Component Structure
```typescript
// ✅ Good: Clear component structure with proper TypeScript
interface InvoiceCardProps {
  invoice: Invoice
  onStatusChange?: (status: InvoiceStatus) => void
}

export function InvoiceCard({ invoice, onStatusChange }: InvoiceCardProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusChange = async (newStatus: InvoiceStatus) => {
    setIsUpdating(true)
    try {
      await updateInvoiceStatus(invoice.id, newStatus)
      onStatusChange?.(newStatus)
    } catch (error) {
      console.error('Failed to update invoice status:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invoice #{invoice.invoiceNumber}</CardTitle>
        <CardDescription>{invoice.clientName}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold">
            {formatCurrency(invoice.total, invoice.currency)}
          </span>
          <Badge variant={getStatusVariant(invoice.status)}>
            {invoice.status}
          </Badge>
        </div>
      </CardContent>
      {onStatusChange && (
        <CardFooter>
          <Button
            onClick={() => handleStatusChange('SENT')}
            disabled={isUpdating || invoice.status !== 'DRAFT'}
          >
            {isUpdating ? 'Sending...' : 'Send Invoice'}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
```

### Hooks and State Management
```typescript
// ✅ Good: Custom hook for business logic
function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchInvoices = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await invoiceApi.getAll()
      setInvoices(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch invoices')
    } finally {
      setLoading(false)
    }
  }, [])

  const createInvoice = useCallback(async (invoiceData: CreateInvoiceData) => {
    try {
      const newInvoice = await invoiceApi.create(invoiceData)
      setInvoices(prev => [newInvoice, ...prev])
      return newInvoice
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create invoice')
      throw err
    }
  }, [])

  useEffect(() => {
    fetchInvoices()
  }, [fetchInvoices])

  return {
    invoices,
    loading,
    error,
    refetch: fetchInvoices,
    createInvoice
  }
}
```

### File Organization
```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Route groups for organization
│   ├── dashboard/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── loading.tsx
│   └── api/
├── components/            # Reusable UI components
│   ├── ui/               # Shadcn/ui components
│   ├── forms/            # Form components
│   └── layout/           # Layout components
├── lib/                  # Utility libraries
│   ├── db.ts            # Database client
│   ├── utils.ts         # General utilities
│   ├── validations.ts   # Zod schemas
│   └── constants.ts     # App constants
├── hooks/               # Custom React hooks
├── types/               # TypeScript type definitions
└── styles/              # Global styles
```

## File and Directory Structure

### Directory Naming
- Use **kebab-case** for directories: `user-profile`, `invoice-list`
- Use **camelCase** for files: `userProfile.tsx`, `invoiceList.tsx`
- Group related files in directories

### File Naming Conventions
```typescript
// Pages and Routes
app/dashboard/page.tsx          // Main dashboard page
app/invoices/page.tsx           // Invoices list page
app/invoices/[id]/page.tsx      // Individual invoice page

// Components
components/invoice-card.tsx     // Invoice card component
components/invoice-form.tsx     // Invoice creation form
components/ui/button.tsx        // Reusable button component

// Utilities and Types
lib/format-currency.ts          // Currency formatting utility
lib/invoice-schema.ts           // Invoice validation schema
types/invoice.ts               // Invoice type definitions
```

## Naming Conventions

### Variables and Functions
```typescript
// ✅ Good: Descriptive names
const userInvoices = await fetchUserInvoices(userId)
const formattedTotal = formatCurrency(invoice.total, invoice.currency)
const isInvoiceOverdue = checkIfOverdue(invoice.dueDate)

// ❌ Bad: Unclear abbreviations
const usrInv = await fetchUsrInv(uid)
const fmtTot = fmtCurr(inv.tot, inv.curr)
const isOvrd = chkOvrd(inv.dueDt)
```

### Constants
```typescript
// ✅ Good: UPPER_SNAKE_CASE for constants
const MAX_INVOICE_ITEMS = 50
const DEFAULT_CURRENCY = 'USD'
const IRS_MILEAGE_RATE = 0.67

// ✅ Good: Exported constants in separate file
export const INVOICE_STATUS = {
  DRAFT: 'DRAFT',
  SENT: 'SENT',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE'
} as const
```

### Components
```typescript
// ✅ Good: PascalCase with descriptive names
export function InvoiceCard() { /* ... */ }
export function ExpenseForm() { /* ... */ }
export function DashboardStats() { /* ... */ }

// ✅ Good: Component file names match component names
// InvoiceCard.tsx contains InvoiceCard component
// ExpenseForm.tsx contains ExpenseForm component
```

## Code Style

### Formatting
- Use **Prettier** with the project's configuration
- Maximum line length: **100 characters**
- Use **semicolons** at the end of statements
- Use **single quotes** for strings (except for JSX attributes)

### Import Organization
```typescript
// ✅ Good: Organized imports
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { currentUser } from '@clerk/nextjs'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { formatCurrency } from '@/lib/format-currency'
import { Invoice } from '@/types/invoice'

// Local imports after external imports
import { useInvoices } from './hooks/use-invoices'
```

### Error Handling
```typescript
// ✅ Good: Comprehensive error handling
try {
  const invoice = await createInvoice(invoiceData)

  // Success handling
  toast.success('Invoice created successfully')
  router.push(`/invoices/${invoice.id}`)

} catch (error) {
  // Error handling with user feedback
  console.error('Failed to create invoice:', error)

  if (error instanceof ValidationError) {
    setErrors(error.details)
  } else if (error instanceof NetworkError) {
    toast.error('Network error. Please check your connection.')
  } else {
    toast.error('Failed to create invoice. Please try again.')
  }
}
```

## Database and API Standards

### Prisma Query Patterns
```typescript
// ✅ Good: Type-safe queries with proper error handling
export async function getUserInvoices(userId: string): Promise<Invoice[]> {
  try {
    return await prisma.invoice.findMany({
      where: { userId },
      include: {
        items: true,
        attachments: true
      },
      orderBy: { createdAt: 'desc' }
    })
  } catch (error) {
    console.error('Failed to fetch user invoices:', error)
    throw new Error('Unable to fetch invoices')
  }
}

// ✅ Good: Transaction for related operations
export async function createInvoiceWithItems(
  userId: string,
  invoiceData: CreateInvoiceData
): Promise<Invoice> {
  try {
    return await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.create({
        data: {
          userId,
          ...invoiceData,
          total: calculateTotal(invoiceData.items)
        }
      })

      await tx.invoiceItem.createMany({
        data: invoiceData.items.map(item => ({
          invoiceId: invoice.id,
          ...item
        }))
      })

      return invoice
    })
  } catch (error) {
    console.error('Failed to create invoice with items:', error)
    throw new Error('Unable to create invoice')
  }
}
```

### API Route Patterns
```typescript
// app/api/invoices/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { z } from 'zod'

const createInvoiceSchema = z.object({
  clientName: z.string().min(1, 'Client name is required'),
  clientEmail: z.string().email('Invalid email address'),
  currency: z.string().default('USD'),
  items: z.array(z.object({
    description: z.string().min(1),
    quantity: z.number().positive(),
    rate: z.number().positive()
  })).min(1, 'At least one item is required')
})

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = createInvoiceSchema.parse(body)

    const invoice = await createInvoice(user.id, validatedData)

    return NextResponse.json(invoice, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Invoice creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

## Testing Standards

### Unit Test Structure
```typescript
// __tests__/components/invoice-card.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { InvoiceCard } from '@/components/invoice-card'
import { mockInvoice } from '@/test/mocks'

describe('InvoiceCard', () => {
  it('displays invoice information correctly', () => {
    render(<InvoiceCard invoice={mockInvoice} />)

    expect(screen.getByText('Invoice #001')).toBeInTheDocument()
    expect(screen.getByText('$1,500.00')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('calls onStatusChange when send button is clicked', () => {
    const mockOnStatusChange = jest.fn()
    render(
      <InvoiceCard
        invoice={mockInvoice}
        onStatusChange={mockOnStatusChange}
      />
    )

    const sendButton = screen.getByRole('button', { name: /send invoice/i })
    fireEvent.click(sendButton)

    expect(mockOnStatusChange).toHaveBeenCalledWith('SENT')
  })
})
```

### Test File Organization
```
__tests__/
├── components/           # Component tests
├── lib/                 # Utility function tests
├── hooks/              # Custom hook tests
├── api/                # API route tests
└── e2e/                # End-to-end tests

test/
├── mocks/              # Test data mocks
├── fixtures/           # Test data fixtures
└── utils/              # Test utilities
```

## Documentation Standards

### Code Comments
```typescript
// ✅ Good: Explain why, not what
// Calculate prorated home office deduction based on IRS guidelines
// Business percentage must be reasonable and verifiable
function calculateHomeOfficeDeduction(
  totalRent: number,
  businessPercentage: number,
  monthsUsed: number
): number {
  // Validate business percentage (must be between 1-50% for home office)
  if (businessPercentage < 1 || businessPercentage > 50) {
    throw new Error('Business percentage must be between 1% and 50%')
  }

  return (totalRent * businessPercentage / 100) * (monthsUsed / 12)
}

// ❌ Bad: Obvious comments
// This function adds two numbers
function add(a: number, b: number): number {
  return a + b // Return the sum
}
```

### JSDoc Comments
```typescript
/**
 * Creates a new invoice for a client
 * @param userId - The ID of the user creating the invoice
 * @param invoiceData - The invoice data including client info and items
 * @returns Promise resolving to the created invoice
 * @throws {ValidationError} When invoice data is invalid
 * @throws {DatabaseError} When database operation fails
 */
export async function createInvoice(
  userId: string,
  invoiceData: CreateInvoiceData
): Promise<Invoice> {
  // Implementation...
}
```

---

## Enforcement

### Automated Tools
- **ESLint**: Code quality and style enforcement
- **Prettier**: Code formatting
- **TypeScript**: Type checking
- **Husky**: Pre-commit hooks for quality checks

### Code Review Checklist
- [ ] TypeScript types are properly defined
- [ ] Error handling is comprehensive
- [ ] Code follows established patterns
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] Security best practices are followed

### Tools Configuration

Create `.eslintrc.json`:
```json
{
  "extends": ["next/core-web-vitals", "@typescript-eslint/recommended"],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/prefer-const": "error"
  }
}
```

Create `.prettierrc`:
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2
}
```

---

**Last Updated**: 2024-01-15
**Version**: 1.0.0
**Review Cycle**: Every 3 months or when adding team members
