# Database Documentation

This directory contains all database-related documentation for NeonFlow, including schema definitions, migration guidelines, and data modeling decisions.

## Overview

NeonFlow uses **PostgreSQL** as the primary database with **Prisma** as the ORM. The database is hosted on **Neon.tech** for serverless scalability.

## Key Concepts

### Data Model Philosophy
- **Normalized Design**: Balance between normalization and query performance
- **Audit Trail**: Track all changes for financial compliance
- **Multi-tenancy**: User-scoped data with Clerk authentication
- **Type Safety**: Full TypeScript integration via Prisma

### Naming Conventions
- **Tables**: snake_case (e.g., `user_invoices`)
- **Columns**: camelCase (e.g., `clientName`)
- **Indexes**: `idx_table_column` format
- **Foreign Keys**: `table_referenced_table_id` format

## Schema Structure

### Core Entities
1. **Users** - User accounts and profiles
2. **Invoices** - Client invoices and billing
3. **InvoiceItems** - Line items for invoices
4. **Expenses** - Business expenses and deductions
5. **ExpenseCategories** - Predefined expense categories
6. **Currencies** - Supported currencies and rates
7. **Attachments** - File attachments for receipts/invoices

### Relationships
```
User (1) ──── (M) Invoice
User (1) ──── (M) Expense
Invoice (1) ──── (M) InvoiceItem
Expense (1) ──── (1) ExpenseCategory
User (1) ──── (M) Attachment
```

## Development Workflow

### Schema Changes
1. **Local Development**: Modify `prisma/schema.prisma`
2. **Generate Migration**: `npx prisma migrate dev`
3. **Test Migration**: Verify in development environment
4. **Deploy Migration**: Apply to staging/production via CI/CD

### Best Practices
- **Backward Compatibility**: Design migrations to not break existing queries
- **Data Migration**: Include data transformation scripts when needed
- **Rollback Strategy**: Plan rollback procedures for complex changes
- **Performance Impact**: Test query performance after schema changes

## Files

| File | Description |
|------|-------------|
| [`schema.prisma`](./schema.prisma) | Complete Prisma schema definition |
| [`migrations.md`](./migrations.md) | Database migration guidelines |
| [`indexes.md`](./indexes.md) | Database indexing strategy |
| [`seed-data.md`](./seed-data.md) | Development seed data |
| [`backup-strategy.md`](./backup-strategy.md) | Data backup and recovery |

## Quick Reference

### Common Queries
```sql
-- Get user's recent invoices
SELECT * FROM invoices
WHERE user_id = $1
ORDER BY created_at DESC
LIMIT 10;

-- Calculate monthly expenses by category
SELECT category_id, SUM(amount) as total
FROM expenses
WHERE user_id = $1 AND created_at >= $2
GROUP BY category_id;
```

### Performance Considerations
- **Indexes**: Primary keys and foreign keys automatically indexed
- **Query Optimization**: Use `EXPLAIN ANALYZE` for query analysis
- **Connection Pooling**: Handled by Prisma and Neon
- **Caching**: Implement Redis for frequently accessed data

## Monitoring

### Key Metrics
- **Query Performance**: Slow query logs
- **Connection Usage**: Monitor Neon connection limits
- **Storage Growth**: Track database size over time
- **Backup Status**: Regular backup verification

### Alerts
- Query duration > 1000ms
- Connection pool exhaustion
- Storage usage > 80%
- Failed backup attempts

---

**Last Updated**: 2024-01-15
**Maintained by**: Engineering Team
