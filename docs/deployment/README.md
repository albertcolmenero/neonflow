# Deployment and CI/CD Documentation

This directory contains deployment procedures, CI/CD pipelines, and operational documentation for NeonFlow.

## Deployment Architecture

### Hosting Environment
- **Platform**: Vercel (Frontend, API Routes, Serverless Functions)
- **Database**: Neon.tech (PostgreSQL)
- **File Storage**: Vercel Blob or Cloudflare R2
- **CDN**: Vercel Edge Network

### Environment Strategy
- **Development**: Feature branches with preview deployments
- **Staging**: Main branch deployed to staging environment
- **Production**: Release branches deployed to production

## CI/CD Pipeline

### GitHub Actions Workflow
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run test:coverage
      - run: npm run build

  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm audit --audit-level high
      - run: npm run security-scan

  deploy-staging:
    needs: [test, security]
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    steps:
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          alias-domains: staging.neonflow.com

  deploy-production:
    needs: [test, security]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          production: true
```

## Environment Configuration

### Environment Variables
```env
# Production Environment Variables
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://neonflow.com

# Database
DATABASE_URL=postgresql://user:pass@ep-xxx.us-east-1.neon.tech/dbname?sslmode=require
DIRECT_DATABASE_URL=postgresql://user:pass@ep-xxx.us-east-1.neon.tech/dbname?sslmode=require

# Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxx
CLERK_SECRET_KEY=sk_live_xxx

# External Services
EXCHANGE_RATE_API_KEY=your_production_key

# Monitoring
SENTRY_DSN=https://xxx@sentry.io/xxx
ANALYTICS_ID=GA_xxx
```

### Secret Management
- **Vercel Secrets**: For environment variables
- **Neon Secrets**: For database credentials
- **Clerk Secrets**: For authentication keys
- **AWS Secrets Manager**: For additional secrets (if needed)

## Deployment Process

### Pre-deployment Checklist
- [ ] All tests passing
- [ ] Security scan clean
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] Rollback plan documented

### Deployment Steps
1. **Create Release Branch**
   ```bash
   git checkout main
   git pull origin main
   git checkout -b release/v1.2.3
   ```

2. **Update Version**
   ```bash
   npm version patch  # or minor/major
   git push origin release/v1.2.3
   ```

3. **Create Pull Request**
   - Merge release branch to main
   - Automated deployment triggered
   - Monitor deployment status

4. **Post-deployment Verification**
   - Health checks passing
   - Core functionality tested
   - Performance metrics normal
   - Error rates within acceptable limits

## Rollback Strategy

### Immediate Rollback (< 5 minutes)
```bash
# Quick rollback to previous deployment
vercel rollback

# Or redeploy previous commit
git revert HEAD~1
git push origin main
```

### Database Rollback
```sql
-- Create restore point before deployment
CREATE DATABASE neonflow_backup AS REPLICA OF neonflow;

-- Rollback if needed
DROP DATABASE neonflow;
ALTER DATABASE neonflow_backup RENAME TO neonflow;
```

### Feature Flags Rollback
```typescript
// Use feature flags for gradual rollouts
const FEATURES = {
  NEW_INVOICE_UI: process.env.NODE_ENV === 'production' ? false : true,
  MULTI_CURRENCY: true,
  ADVANCED_REPORTING: false
}
```

## Monitoring and Observability

### Application Monitoring
- **Vercel Analytics**: Performance and usage metrics
- **Sentry**: Error tracking and alerting
- **LogRocket**: User session recording
- **DataDog**: Infrastructure monitoring

### Business Monitoring
- **Stripe**: Payment metrics (future)
- **Database**: Query performance and usage
- **API**: Response times and error rates
- **User**: Sign-up rates, retention, feature usage

### Alert Configuration
```yaml
# Alert Rules
alerts:
  - name: "High Error Rate"
    condition: "error_rate > 5%"
    channels: ["slack", "email"]

  - name: "Slow Response Time"
    condition: "p95_response_time > 2000ms"
    channels: ["slack"]

  - name: "Database Connection Issues"
    condition: "db_connections > 90%"
    channels: ["slack", "email"]
```

## Performance Optimization

### Frontend Optimization
- **Static Generation**: Use Next.js ISR for static pages
- **Image Optimization**: Next.js Image component with WebP
- **Bundle Analysis**: Monitor bundle size with `@next/bundle-analyzer`
- **Caching**: Implement appropriate cache headers

### Database Optimization
- **Connection Pooling**: Neon handles connection pooling
- **Query Optimization**: Use Prisma's query optimization
- **Indexing**: Monitor and optimize database indexes
- **Caching**: Redis for frequently accessed data

### CDN and Edge
- **Vercel Edge**: Global CDN for static assets
- **Image CDN**: Automatic image optimization
- **API Caching**: Cache API responses at edge
- **Geo-distribution**: Serve content from nearest edge location

## Backup and Recovery

### Database Backups
- **Automatic**: Neon provides daily backups
- **Point-in-time Recovery**: Restore to any point in time
- **Manual Backups**: Before major deployments
- **Backup Testing**: Regular restore testing

### File Backups
- **Receipt Storage**: Cloudflare R2 with versioning
- **Backup Schedule**: Daily incremental, weekly full
- **Retention**: 30 days for incremental, 1 year for full

### Disaster Recovery
- **RTO**: 4 hours (Recovery Time Objective)
- **RPO**: 1 hour (Recovery Point Objective)
- **Failover**: Automatic failover to backup region
- **Testing**: Quarterly disaster recovery drills

## Security in Deployment

### SSL/TLS Configuration
- **Certificate**: Automatic SSL certificates
- **HSTS**: HTTP Strict Transport Security enabled
- **Ciphers**: Modern cipher suites only

### Access Control
- **Vercel Dashboard**: Team member access control
- **Database Access**: IP whitelisting and authentication
- **API Keys**: Environment-specific keys with rotation

### Security Scanning
- **Dependency Scanning**: npm audit in CI/CD
- **Container Scanning**: If using containers
- **SAST/DAST**: Static and dynamic security testing

## Files

| File | Description |
|------|-------------|
| [`vercel-deployment.md`](./vercel-deployment.md) | Vercel-specific deployment guide |
| [`ci-cd.md`](./ci-cd.md) | CI/CD pipeline documentation |
| [`environment-variables.md`](./environment-variables.md) | Environment configuration guide |
| [`monitoring.md`](./monitoring.md) | Monitoring and alerting setup |
| [`rollback.md`](./rollback.md) | Rollback procedures and strategies |

---

**Last Updated**: 2024-01-15
**Deployment Frequency**: Continuous
**Rollback Time**: < 5 minutes
**Uptime SLA**: 99.9%
