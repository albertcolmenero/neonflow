# ADR-002: Authentication Provider Selection

## Status
Accepted

## Context
NeonFlow handles sensitive financial data and requires secure user authentication with these requirements:

### Security Requirements
- Secure user authentication and session management
- Protection of financial data (invoices, expenses, client information)
- Compliance with data protection regulations
- Audit trails for user actions

### User Experience Requirements
- Simple onboarding process (especially for solo consultants)
- Multi-device support (desktop, mobile, tablet)
- Passwordless options where possible
- Social login integration

### Technical Requirements
- Easy integration with Next.js App Router
- TypeScript support
- Server-side authentication validation
- Middleware support for route protection
- User management and profile features

### Business Requirements
- Cost-effective for small user base (initially solo user)
- Scalable for future team expansion
- Good developer experience and documentation

## Decision
We will use **Clerk.com** as our authentication provider with the following configuration:

### Implementation Details
- **Provider**: Clerk Authentication
- **Integration**: @clerk/nextjs package
- **Session Management**: Clerk's built-in session handling
- **User Management**: Clerk Dashboard + API
- **Middleware**: Clerk's Next.js middleware for route protection

### Key Features to Use
- Email/password authentication
- Social login (Google, GitHub - optional)
- User profile management
- Organization support (for future team features)
- Audit logs and security monitoring

## Consequences

### Positive
- **Security**: Enterprise-grade security with regular audits
- **Developer Experience**: Excellent Next.js integration with TypeScript support
- **User Experience**: Smooth authentication flow with good UX patterns
- **Scalability**: Handles user growth without infrastructure changes
- **Compliance**: SOC 2 compliant, GDPR ready
- **Features**: Rich feature set (orgs, profiles, audit logs)

### Negative
- **Vendor Dependency**: Reliance on third-party service
- **Cost**: Free tier limits, paid plans for advanced features
- **Customization Limits**: Some UI customization constraints
- **Data Residency**: User data stored by Clerk (US-based)

### Risks
- **Service Outage**: Authentication service downtime affects app availability
- **Pricing Changes**: Cost increases could impact budget
- **Migration Complexity**: Switching providers later would be complex

## Alternatives Considered

### Option 1: NextAuth.js (Self-hosted)
- **Pros**: Full control, customizable, open source
- **Cons**: Higher development complexity, security maintenance burden
- **Rejected Because**: MVP timeline constraints, security expertise requirements

### Option 2: Supabase Auth
- **Pros**: Integrated with database, good free tier
- **Cons**: Less mature Next.js integration, tied to Supabase ecosystem
- **Rejected Because**: Prefer dedicated auth provider, Neon database choice already made

### Option 3: Firebase Auth
- **Pros**: Mature, feature-rich, good Next.js integration
- **Cons**: Google ecosystem lock-in, complex pricing
- **Rejected Because**: Prefer independent auth provider, pricing complexity

### Option 4: Custom JWT Implementation
- **Pros**: Full control, minimal dependencies
- **Cons**: High security risk, development time, maintenance burden
- **Rejected Because**: Financial data requires battle-tested security

## Implementation Notes

### Middleware Configuration
```typescript
// middleware.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/invoices(.*)',
  '/expenses(.*)',
  '/reports(.*)',
])

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect()
})

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
}
```

### Environment Variables
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### User Context Usage
```typescript
// app/dashboard/layout.tsx
import { currentUser } from '@clerk/nextjs/server'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await currentUser()

  return (
    <div>
      <header>Welcome, {user?.firstName}!</header>
      {children}
    </div>
  )
}
```

### API Route Protection
```typescript
// app/api/invoices/route.ts
import { currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const user = await currentUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Fetch user's invoices
  const invoices = await prisma.invoice.findMany({
    where: { userId: user.id }
  })

  return NextResponse.json(invoices)
}
```

## Related ADRs
- [ADR-001: Database Choice](./adr-001-database-choice.md) - How user data is stored
- [ADR-009: Security Guidelines](../security/authentication.md) - Detailed auth implementation

## Date
2024-01-15

## Authors
- Engineering Team
