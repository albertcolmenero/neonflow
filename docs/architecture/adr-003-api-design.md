# ADR-003: API Design Patterns

## Status
Accepted

## Context
NeonFlow requires a consistent, maintainable API design that supports:

### Functional Requirements
- CRUD operations for invoices, expenses, and reports
- File upload for receipts and invoice attachments
- Real-time data synchronization
- Multi-currency calculations and conversions
- Export functionality for reports

### Technical Requirements
- RESTful design principles
- TypeScript integration with type safety
- Error handling and validation
- Pagination for large datasets
- Caching strategies
- Rate limiting considerations

### Developer Experience Requirements
- Clear, predictable API patterns
- Comprehensive error messages
- Consistent response formats
- Easy testing and debugging
- Good documentation

### Performance Requirements
- Efficient database queries
- Proper indexing strategy
- Response time optimization
- Memory-efficient file handling

## Decision
We will implement a **RESTful API** with the following design patterns:

### Core Principles
- **RESTful Resource Design**: Use HTTP methods and resource-based URLs
- **Consistent Response Format**: Standardized JSON responses
- **Comprehensive Error Handling**: Detailed error responses with codes
- **Type Safety**: Full TypeScript integration
- **Pagination**: Cursor-based pagination for large datasets

### API Structure
```
/api/
├── invoices/           # Invoice management
├── expenses/           # Expense tracking
├── reports/            # Report generation
├── currency/           # Currency conversion
├── upload/             # File upload handling
└── health/             # Health checks
```

## Consequences

### Positive
- **Predictability**: Consistent patterns make API easy to learn and use
- **Type Safety**: Full TypeScript integration prevents runtime errors
- **Maintainability**: Clear structure supports team collaboration
- **Performance**: Optimized queries and proper pagination
- **Developer Experience**: Good DX with clear error messages and documentation

### Negative
- **Initial Setup Time**: More upfront design work required
- **Learning Curve**: Team needs to learn established patterns
- **Flexibility Trade-off**: Strict patterns may limit creative solutions

### Risks
- **Over-engineering**: Complex patterns for simple operations
- **Maintenance Overhead**: Keeping patterns consistent across team
- **Breaking Changes**: API evolution requires careful versioning

## Alternatives Considered

### Option 1: GraphQL API
- **Pros**: Flexible queries, single endpoint, type safety
- **Cons**: Higher complexity, caching challenges, overkill for our use case
- **Rejected Because**: REST is simpler for our CRUD-heavy operations, faster development

### Option 2: tRPC
- **Pros**: Type-safe, excellent DX, no code generation
- **Cons**: Less standard, smaller ecosystem, vendor lock-in concerns
- **Rejected Because**: Want to maintain broader compatibility and standards

### Option 3: Simple Route Handlers
- **Pros**: Fast development, minimal abstraction
- **Cons**: Inconsistent patterns, harder maintenance, poor error handling
- **Rejected Because**: Need consistency for team collaboration and future scaling

## Implementation Notes

### Response Format Standards

#### Success Response
```typescript
interface ApiResponse<T> {
  success: true
  data: T
  message?: string
  timestamp: string
}

interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    hasNext: boolean
    hasPrev: boolean
  }
}
```

#### Error Response
```typescript
interface ApiError {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, any>
    timestamp: string
  }
}
```

### HTTP Status Code Usage
- **200 OK**: Successful GET, PUT, PATCH
- **201 Created**: Successful POST
- **204 No Content**: Successful DELETE
- **400 Bad Request**: Validation errors
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **422 Unprocessable Entity**: Business logic validation
- **500 Internal Server Error**: Server errors

### Route Handler Pattern
```typescript
// app/api/invoices/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'

const createInvoiceSchema = z.object({
  clientName: z.string().min(1),
  clientEmail: z.string().email(),
  currency: z.string().default('USD'),
  items: z.array(z.object({
    description: z.string(),
    quantity: z.number().positive(),
    rate: z.number().positive(),
  }))
})

export async function GET(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    const invoices = await prisma.invoice.findMany({
      where: { userId: user.id },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' }
    })

    const total = await prisma.invoice.count({ where: { userId: user.id } })

    return NextResponse.json({
      success: true,
      data: invoices,
      pagination: {
        page,
        limit,
        total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      },
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('GET /api/invoices error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = createInvoiceSchema.parse(body)

    const invoice = await prisma.invoice.create({
      data: {
        ...validatedData,
        userId: user.id,
        status: 'DRAFT',
        total: validatedData.items.reduce((sum, item) =>
          sum + (item.quantity * item.rate), 0
        )
      }
    })

    return NextResponse.json({
      success: true,
      data: invoice,
      message: 'Invoice created successfully',
      timestamp: new Date().toISOString()
    }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request data',
            details: error.errors
          }
        },
        { status: 400 }
      )
    }

    console.error('POST /api/invoices error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}
```

### Error Handling Middleware
```typescript
// lib/api-error-handler.ts
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
          timestamp: new Date().toISOString()
        }
      },
      { status: error.statusCode }
    )
  }

  console.error('Unhandled API error:', error)
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
        timestamp: new Date().toISOString()
      }
    },
    { status: 500 }
  )
}
```

## Related ADRs
- [ADR-001: Database Choice](./adr-001-database-choice.md) - Database integration patterns
- [ADR-002: Authentication Provider](./adr-002-authentication-provider.md) - Auth integration in APIs
- [ADR-009: Security Guidelines](../security/api-security.md) - API security measures

## Date
2024-01-15

## Authors
- Engineering Team
