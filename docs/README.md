# NeonFlow Documentation

This directory contains all engineering and product documentation for the NeonFlow bookkeeping application.

## Documentation Structure

### 📁 [architecture/](./architecture/)
Architecture Decision Records (ADRs) and system design documentation
- `adr-001-database-choice.md` - Database technology selection
- `adr-002-authentication-provider.md` - Authentication solution choice
- `adr-003-api-design.md` - API design patterns and conventions
- `adr-004-ui-component-library.md` - UI component library selection

### 📁 [api/](./api/)
API documentation and specifications
- `endpoints.md` - Complete API endpoint documentation
- `contracts.md` - Request/response contracts and schemas
- `error-handling.md` - Error response patterns

### 📁 [database/](./database/)
Database schema and data model documentation
- `schema.prisma` - Prisma schema definition
- `migrations.md` - Database migration guidelines
- `indexes.md` - Database indexing strategy

### 📁 [development/](./development/)
Development environment and workflow documentation
- `setup.md` - Development environment setup guide
- `coding-standards.md` - Code style and conventions
- `git-workflow.md` - Git branching and PR guidelines
- `contributing.md` - Contribution guidelines for team members

### 📁 [components/](./components/)
Frontend component library documentation
- `library.md` - Available UI components and usage
- `patterns.md` - Common UI patterns and implementations
- `accessibility.md` - Accessibility guidelines

### 📁 [testing/](./testing/)
Testing strategy and guidelines
- `strategy.md` - Testing approach and coverage goals
- `unit-testing.md` - Unit testing guidelines
- `integration-testing.md` - Integration testing patterns
- `e2e-testing.md` - End-to-end testing setup

### 📁 [deployment/](./deployment/)
Deployment and operations documentation
- `vercel-deployment.md` - Vercel deployment configuration
- `ci-cd.md` - Continuous integration and deployment
- `environment-variables.md` - Environment configuration

### 📁 [security/](./security/)
Security guidelines and best practices
- `authentication.md` - Authentication implementation details
- `data-protection.md` - Data protection and privacy measures
- `api-security.md` - API security measures

### 📁 [features/](./features/)
Detailed feature specifications
- `invoicing.md` - Invoice creation and management
- `expense-tracking.md` - Expense logging and categorization
- `reporting.md` - Report generation and export
- `multi-currency.md` - Multi-currency support implementation

## Quick Start

1. **New Team Member?** Start with [`development/setup.md`](./development/setup.md)
2. **Planning a feature?** Check [`features/`](./features/) for existing specifications
3. **Making architectural changes?** Create an ADR in [`architecture/`](./architecture/)
4. **Adding API endpoints?** Document in [`api/`](./api/)

## Document Standards

All documents should follow these standards:

### Naming Convention
- Use lowercase with hyphens: `my-document.md`
- Use descriptive, action-oriented names
- Prefix ADR files with sequential numbers: `adr-001-title.md`

### Content Structure
- **Purpose**: What the document covers
- **Scope**: What's included/excluded
- **Implementation**: How to implement
- **Examples**: Code examples where relevant
- **References**: Links to related documents/PRs

### Review Process
- All documents require PR review
- Technical documents need engineering approval
- Product documents need product approval

## Contributing to Documentation

1. Follow the established structure and naming conventions
2. Use clear, concise language suitable for junior developers
3. Include practical examples and code snippets
4. Update related documents when making changes
5. Keep documentation current with code changes

---

**Last Updated**: $(date)
**Version**: 1.0.0
