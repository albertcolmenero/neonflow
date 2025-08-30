# UI Components and Design System

This directory contains documentation for NeonFlow's UI components, design patterns, and accessibility guidelines.

## Component Library

### Shadcn/ui Components
NeonFlow uses shadcn/ui as the primary component library, providing:

- **Consistent Design**: Unified look and feel across the application
- **Accessibility**: WCAG 2.1 AA compliant components
- **Customizable**: Easy theming and customization
- **TypeScript**: Full TypeScript support with proper typing

### Available Components
```typescript
// Core UI Components
import {
  Button,
  Input,
  Card,
  Dialog,
  DropdownMenu,
  Table,
  Form,
  Badge,
  Avatar,
  Tabs,
  Toast
} from "@/components/ui"

// Form Components
import { InvoiceForm } from "@/components/forms/invoice-form"
import { ExpenseForm } from "@/components/forms/expense-form"

// Layout Components
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Sidebar } from "@/components/layout/sidebar"

// Business Components
import { InvoiceCard } from "@/components/invoice-card"
import { ExpenseList } from "@/components/expense-list"
import { CurrencyConverter } from "@/components/currency-converter"
```

## Design Patterns

### Component Structure
```typescript
// Standard component pattern
interface ComponentProps {
  // Required props first
  requiredProp: string
  // Optional props with defaults
  optionalProp?: string
  // Event handlers
  onAction?: (data: any) => void
  // Children
  children?: React.ReactNode
}

export function MyComponent({
  requiredProp,
  optionalProp = "default",
  onAction,
  children
}: ComponentProps) {
  return (
    <div className="my-component">
      {/* Component implementation */}
    </div>
  )
}
```

### State Management Patterns
```typescript
// Local state with useState
const [isLoading, setIsLoading] = useState(false)

// Server state with SWR
const { data, error, mutate } = useSWR('/api/invoices', fetcher)

// Form state with react-hook-form
const { register, handleSubmit, formState: { errors } } = useForm()
```

## Styling Guidelines

### Tailwind CSS Classes
```typescript
// Consistent spacing
const spacing = "p-4 space-y-4"

// Color scheme
const colors = "bg-blue-50 text-blue-900 border-blue-200"

// Responsive design
const responsive = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

// Interactive states
const interactive = "hover:bg-blue-100 focus:ring-2 focus:ring-blue-500"
```

### Theme Configuration
```typescript
// tailwind.config.ts
const config = {
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          500: '#3b82f6',
          900: '#1e3a8a'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  }
}
```

## Accessibility Guidelines

### WCAG 2.1 AA Compliance
- **Color Contrast**: 4.5:1 ratio for normal text, 3:1 for large text
- **Keyboard Navigation**: All interactive elements keyboard accessible
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Focus Management**: Visible focus indicators and logical tab order

### Implementation Examples
```typescript
// Accessible button
<Button
  aria-label="Delete invoice"
  onClick={handleDelete}
>
  <TrashIcon aria-hidden="true" />
  Delete
</Button>

// Accessible form
<FormField>
  <Label htmlFor="email">Email Address</Label>
  <Input
    id="email"
    type="email"
    aria-describedby="email-error"
    aria-invalid={!!errors.email}
  />
  {errors.email && (
    <ErrorMessage id="email-error" role="alert">
      {errors.email.message}
    </ErrorMessage>
  )}
</FormField>
```

## Files

| File | Description |
|------|-------------|
| [`library.md`](./library.md) | Complete component library reference |
| [`patterns.md`](./patterns.md) | Common UI patterns and implementations |
| [`accessibility.md`](./accessibility.md) | Accessibility guidelines and testing |

---

**Last Updated**: 2024-01-15
**Design System**: shadcn/ui + Tailwind CSS
**Accessibility**: WCAG 2.1 AA
