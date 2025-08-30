# ADR-001: Database Technology Selection

## Status
Accepted

## Context
NeonFlow requires a robust database solution for storing:
- Invoice data (client info, line items, status tracking)
- Expense records (amounts, categories, receipts)
- User authentication data (via Clerk integration)
- Multi-currency transaction data
- Audit trails for financial compliance

Key requirements:
- ACID compliance for financial data integrity
- Scalability for future growth
- Cost-effectiveness for solo consultant use
- Easy integration with Next.js and Prisma ORM
- Support for complex queries and aggregations

## Decision
We will use **PostgreSQL with Neon.tech** as our database solution, accessed through **Prisma ORM**.

### Technology Stack:
- **Database**: PostgreSQL (hosted on Neon.tech)
- **ORM**: Prisma 6.x
- **Migration Tool**: Prisma Migrate
- **Connection**: Connection pooling via Prisma Client

## Consequences

### Positive
- **Data Integrity**: ACID compliance ensures financial data accuracy
- **Type Safety**: Prisma generates TypeScript types from schema
- **Developer Experience**: Excellent DX with auto-completion and validation
- **Scalability**: PostgreSQL handles complex queries and aggregations well
- **Cost**: Neon.tech offers generous free tier for small applications
- **Serverless**: Neon handles connection pooling and scaling automatically

### Negative
- **Learning Curve**: Team needs to learn Prisma query syntax
- **Vendor Lock-in**: Tied to PostgreSQL ecosystem
- **Migration Complexity**: Schema changes require careful migration planning

### Risks
- **Cost Scaling**: Monitor Neon.tech pricing as data grows
- **Connection Limits**: Free tier has connection limits (but sufficient for MVP)

## Alternatives Considered

### Option 1: Supabase (PostgreSQL + Real-time)
- **Pros**: Built-in authentication, real-time subscriptions, generous free tier
- **Cons**: Less control over database configuration, vendor lock-in concerns
- **Rejected Because**: Overkill for our needs, prefer direct Prisma + Neon control

### Option 2: PlanetScale (MySQL)
- **Pros**: Serverless scaling, branching for safe migrations
- **Cons**: MySQL limitations for complex financial queries
- **Rejected Because**: PostgreSQL better suited for financial calculations and JSON operations

### Option 3: MongoDB Atlas
- **Pros**: Flexible schema, good for rapid prototyping
- **Cons**: Eventual consistency concerns for financial data
- **Rejected Because**: Financial data requires ACID guarantees

### Option 4: SQLite + Turso
- **Pros**: Simple, embedded, great DX
- **Cons**: Not suitable for multi-user scenarios, limited concurrent access
- **Rejected Because**: Need multi-user support and cloud hosting

## Implementation Notes

### Database Schema Design
```prisma
// Example schema structure
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now())
  invoices  Invoice[]
  expenses  Expense[]

  @@map("users")
}

model Invoice {
  id          String        @id @default(cuid())
  clientName  String
  clientEmail String
  currency    String        @default("USD")
  status      InvoiceStatus @default(DRAFT)
  total       Decimal       @db.Decimal(10, 2)
  // ... additional fields

  @@map("invoices")
}
```

### Connection Configuration
```typescript
// lib/db.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### Environment Variables
```env
DATABASE_URL="postgresql://user:password@ep-xxx.us-east-1.neon.tech/dbname?sslmode=require"
```

## Related ADRs
- [ADR-003: API Design Patterns](./adr-003-api-design.md) - How we expose database operations via APIs

## Date
2024-01-15

## Authors
- Engineering Team
