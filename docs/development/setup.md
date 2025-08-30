# Development Environment Setup Guide

This guide will walk you through setting up your development environment for NeonFlow. Follow these steps carefully to ensure everything works correctly.

## Prerequisites

Before you begin, make sure you have the following installed:

### Required Software
- **Node.js 18.x or later** - [Download from nodejs.org](https://nodejs.org/)
- **Git** - [Download from git-scm.com](https://git-scm.com/)
- **Visual Studio Code** - [Download from code.visualstudio.com](https://code.visualstudio.com/)

### Optional but Recommended
- **Docker Desktop** - For local database development
- **Postman** or **Insomnia** - For API testing

## Step 1: Clone the Repository

```bash
# Clone the repository
git clone https://github.com/your-org/neonflow.git
cd neonflow

# Install dependencies
npm install
```

## Step 2: Environment Setup

### 1. Copy Environment Template
```bash
# Copy the environment template
cp .env.example .env.local
```

### 2. Set Up Environment Variables

Edit `.env.local` with your values:

```env
# Database Configuration
DATABASE_URL="your-neon-database-url-here"
DIRECT_DATABASE_URL="your-neon-direct-database-url-here"

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_your-clerk-publishable-key"
CLERK_SECRET_KEY="sk_test_your-clerk-secret-key"
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/dashboard"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/dashboard"

# Currency API (Optional - Free tier available)
EXCHANGE_RATE_API_KEY="your-exchange-rate-api-key"

# Development Configuration
NODE_ENV="development"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Get Required API Keys

#### Neon Database Setup
1. Go to [neon.tech](https://neon.tech) and create an account
2. Create a new project
3. Copy the connection string to your `.env.local`
4. Note both the pooled and direct connection URLs

#### Clerk Authentication Setup
1. Go to [clerk.com](https://clerk.com) and create an account
2. Create a new application
3. Copy the publishable key and secret key to your `.env.local`
4. Configure sign-in/sign-up URLs as shown above

#### Exchange Rate API (Optional)
1. Go to [exchangerate-api.com](https://exchangerate-api.com)
2. Sign up for a free account
3. Copy your API key to `.env.local`

## Step 3: Database Setup

### Initialize Prisma
```bash
# Generate Prisma client
npx prisma generate

# Push the schema to your database
npx prisma db push

# (Optional) Seed the database with sample data
npx prisma db seed
```

### Verify Database Connection
```bash
# Open Prisma Studio to view your database
npx prisma studio
```

## Step 4: Development Server

### Start the Application
```bash
# Start the development server
npm run dev
```

The application should now be running at [http://localhost:3000](http://localhost:3000).

### Verify Everything Works
1. Open your browser to `http://localhost:3000`
2. Try to sign up/sign in with Clerk
3. Create a test invoice
4. Check that the database is being updated

## Step 5: VS Code Configuration

### Recommended Extensions
Install these VS Code extensions for the best development experience:

1. **TypeScript Importer** - Auto import TypeScript symbols
2. **Prettier** - Code formatter
3. **ESLint** - Code linting
4. **Tailwind CSS IntelliSense** - Tailwind CSS support
5. **Prisma** - Prisma schema support
6. **GitLens** - Enhanced Git capabilities

### Workspace Settings
Create `.vscode/settings.json` in your project root:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.preferences.importModuleSpecifier": "non-relative",
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"],
    ["cx\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"],
  ],
  "emmet.includeLanguages": {
    "typescript": "typescriptreact",
    "javascript": "javascriptreact"
  }
}
```

## Step 6: Testing Setup

### Install Testing Dependencies
```bash
# Install testing packages (if not already installed)
npm install --save-dev @testing-library/react @testing-library/jest-dom
npm install --save-dev @testing-library/user-event jest-environment-jsdom
```

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Step 7: Git Setup

### Configure Git
```bash
# Set up your Git configuration
git config user.name "Your Name"
git config user.email "your.email@example.com"

# Set up Git hooks for code quality
npm run prepare
```

### Branching Strategy
We use a simplified Git Flow:

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Make your changes
# ... code changes ...

# Commit your changes
git add .
git commit -m "feat: add your feature description"

# Push your branch
git push origin feature/your-feature-name

# Create a Pull Request on GitHub
```

## Step 8: Common Development Tasks

### Adding a New Component
```bash
# Add a new shadcn/ui component
npx shadcn@latest add [component-name]

# Example: Add a button component
npx shadcn@latest add button
```

### Database Schema Changes
```bash
# Modify prisma/schema.prisma
# Then run:
npx prisma migrate dev --name your-migration-name
npx prisma generate
```

### API Development
```typescript
// Create a new API route in app/api/your-endpoint/route.ts
export async function GET() {
  // Your API logic here
  return Response.json({ message: 'Hello World' })
}
```

## Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check your DATABASE_URL in .env.local
# Make sure your Neon database is running
# Try restarting your development server
```

#### Clerk Authentication Issues
```bash
# Verify your Clerk keys in .env.local
# Check the Clerk dashboard for correct configuration
# Clear your browser cookies and try again
```

#### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Restart development server
npm run dev
```

#### Port Already in Use
```bash
# Kill the process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
npm run dev -- -p 3001
```

## Getting Help

### Documentation Resources
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Clerk Documentation](https://clerk.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)

### Team Communication
- **Slack**: #neonflow-dev for development discussions
- **GitHub Issues**: For bug reports and feature requests
- **Pull Request Reviews**: All code changes require review

### Code Review Process
1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Create a Pull Request
5. Address review feedback
6. Merge after approval

## Next Steps

Once your environment is set up:

1. **Read the PRD**: Understand the project requirements
2. **Review the Architecture**: Check the ADR documents
3. **Explore the Codebase**: Familiarize yourself with the structure
4. **Start Small**: Pick a small task from the issue tracker
5. **Ask Questions**: Don't hesitate to ask for help

## Environment Checklist

Before you start coding, verify:

- [ ] Node.js 18+ installed
- [ ] Git configured
- [ ] VS Code with recommended extensions
- [ ] Environment variables set up
- [ ] Database connection working
- [ ] Clerk authentication configured
- [ ] Development server starts without errors
- [ ] Tests are passing
- [ ] Git hooks are working

---

**Last Updated**: 2024-01-15
**Setup Time**: ~30-45 minutes
**Maintained by**: Engineering Team
