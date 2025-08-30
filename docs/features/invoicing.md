# Invoice Management Feature Specification

## Overview
The invoice management system allows users to create, send, track, and manage client invoices with multi-currency support and professional PDF generation.

## User Stories

### Primary User Stories
- **As a consultant**, I want to create professional invoices so that I can bill my clients accurately
- **As a consultant**, I want to send invoices via email so that clients receive them immediately
- **As a consultant**, I want to track invoice status so that I know when payments are received
- **As a consultant**, I want multi-currency support so that I can work with international clients
- **As a consultant**, I want to generate PDF invoices so that I have professional documentation

### Secondary User Stories
- **As a consultant**, I want to customize invoice templates so that they match my branding
- **As a consultant**, I want to add payment terms so that clients know when to pay
- **As a consultant**, I want overdue notifications so that I don't forget to follow up

## Functional Requirements

### Invoice Creation
**FR-INV-001**: Users must be able to create invoices with the following fields:
- Client information (name, email, phone, address)
- Invoice number (auto-generated or manual)
- Issue date and due date
- Currency selection (USD, EUR, GBP, etc.)
- Line items with description, quantity, and unit price
- Subtotal, tax rate, tax amount, and total calculations
- Optional notes and payment terms

**FR-INV-002**: Invoice numbers must be unique and auto-incrementing

**FR-INV-003**: Due dates must default to 30 days from issue date but be editable

**FR-INV-004**: Tax calculations must support both percentage and fixed amount taxes

**FR-INV-005**: Users must be able to add/remove line items dynamically

### Invoice Status Management
**FR-INV-006**: Invoices must support the following statuses:
- DRAFT: Invoice is being created/edited
- SENT: Invoice has been sent to client
- VIEWED: Client has opened the invoice
- PAID: Payment has been received
- OVERDUE: Due date has passed without payment
- CANCELLED: Invoice has been cancelled

**FR-INV-007**: Status transitions must follow business rules:
- DRAFT → SENT (manual action)
- SENT → VIEWED (automatic when opened)
- SENT/VIEWED → PAID (manual action)
- Any status → CANCELLED (manual action)
- SENT/VIEWED → OVERDUE (automatic when due date passes)

**FR-INV-008**: Status changes must be logged with timestamps

### Multi-Currency Support
**FR-INV-009**: Users must be able to select invoice currency from supported currencies

**FR-INV-010**: Currency exchange rates must be fetched from external API

**FR-INV-011**: Invoice totals must be displayed in both invoice currency and user's base currency

**FR-INV-012**: Currency conversion must use real-time rates with fallback to cached rates

### PDF Generation and Email
**FR-INV-013**: Users must be able to generate professional PDF invoices

**FR-INV-014**: PDF must include all invoice details in a clean, professional format

**FR-INV-015**: Users must be able to send invoices via email with PDF attachment

**FR-INV-016**: Email must include customizable message and payment instructions

**FR-INV-017**: System must track email delivery status

### Invoice Tracking and Reminders
**FR-INV-018**: System must automatically mark invoices as overdue

**FR-INV-019**: Users must receive notifications for overdue invoices

**FR-INV-020**: Users must be able to view invoice aging reports

**FR-INV-021**: System must track payment dates and amounts

### Search and Filtering
**FR-INV-022**: Users must be able to search invoices by:
- Client name
- Invoice number
- Status
- Date range
- Amount range

**FR-INV-023**: Users must be able to filter invoices by multiple criteria simultaneously

**FR-INV-024**: Search results must be paginated with 10 items per page default

## Non-Functional Requirements

### Performance
**NFR-INV-001**: Invoice creation must complete within 2 seconds

**NFR-INV-002**: Invoice list must load within 1 second for up to 1000 invoices

**NFR-INV-003**: PDF generation must complete within 3 seconds

**NFR-INV-004**: Search queries must return results within 500ms

### Security
**NFR-INV-005**: Invoice data must be encrypted at rest

**NFR-INV-006**: Users can only access their own invoices

**NFR-INV-007**: Financial data must follow PCI DSS guidelines

**NFR-INV-008**: Audit logs must track all invoice changes

### Usability
**NFR-INV-009**: Interface must be responsive for mobile and desktop

**NFR-INV-010**: Form validation must provide clear error messages

**NFR-INV-011**: Auto-save must prevent data loss during creation

**NFR-INV-012**: Keyboard navigation must be fully supported

## Technical Specifications

### Data Models

#### Invoice Entity
```typescript
interface Invoice {
  id: string
  userId: string
  invoiceNumber: string
  clientName: string
  clientEmail: string
  clientPhone?: string
  clientAddress?: Address
  currency: Currency
  status: InvoiceStatus
  issueDate: Date
  dueDate: Date
  sentAt?: Date
  viewedAt?: Date
  paidAt?: Date
  subtotal: Decimal
  taxRate: Decimal
  taxAmount: Decimal
  discountRate?: Decimal
  discountAmount?: Decimal
  total: Decimal
  notes?: string
  terms?: string
  poNumber?: string
  createdAt: Date
  updatedAt: Date
}
```

#### InvoiceItem Entity
```typescript
interface InvoiceItem {
  id: string
  invoiceId: string
  description: string
  quantity: Decimal
  unitPrice: Decimal
  discount?: Decimal
  lineTotal: Decimal
  createdAt: Date
  updatedAt: Date
}
```

### API Endpoints

#### Create Invoice
```
POST /api/invoices
Content-Type: application/json

Request Body:
{
  "clientName": "string",
  "clientEmail": "string",
  "currency": "USD",
  "issueDate": "2024-01-15",
  "dueDate": "2024-02-15",
  "items": [
    {
      "description": "string",
      "quantity": number,
      "unitPrice": number
    }
  ]
}
```

#### Update Invoice Status
```
PUT /api/invoices/{id}/status
Content-Type: application/json

Request Body:
{
  "status": "SENT",
  "notes": "string (optional)"
}
```

#### Send Invoice
```
POST /api/invoices/{id}/send
Content-Type: application/json

Request Body:
{
  "emailMessage": "string (optional)",
  "ccEmails": ["string"] (optional)
}
```

### User Interface Components

#### Invoice List Component
- Displays invoices in a table/grid format
- Shows key information: number, client, amount, status, due date
- Supports sorting and filtering
- Includes pagination controls
- Provides quick actions (view, edit, send, duplicate)

#### Invoice Form Component
- Multi-step form with validation
- Client information section
- Line items with add/remove functionality
- Financial calculations display
- Preview functionality
- Save as draft option

#### Invoice Detail View
- Complete invoice information display
- Status timeline
- Payment history
- Attached files display
- Action buttons (edit, send, duplicate, delete)

### Business Rules

#### Invoice Numbering
1. Auto-generate format: YYYY-NNN (e.g., 2024-001)
2. Check for uniqueness before saving
3. Allow manual override with uniqueness validation

#### Tax Calculations
1. Tax rate is applied to subtotal
2. Tax amount = subtotal × (taxRate ÷ 100)
3. Total = subtotal + taxAmount - discountAmount

#### Overdue Detection
1. Run daily job to check for overdue invoices
2. Mark as overdue when current date > due date
3. Send notification to user
4. Update dashboard alerts

#### Currency Conversion
1. Fetch rates from ExchangeRate-API daily
2. Cache rates for 24 hours
3. Use base currency for all conversions
4. Show both original and converted amounts

## Error Handling

### Validation Errors
- **Missing required fields**: "Client name is required"
- **Invalid email format**: "Please enter a valid email address"
- **Invalid date format**: "Please enter a valid date"
- **Negative amounts**: "Amount must be positive"
- **Duplicate invoice number**: "Invoice number already exists"

### Business Logic Errors
- **Cannot edit sent invoice**: "Sent invoices cannot be modified"
- **Cannot delete paid invoice**: "Paid invoices cannot be deleted"
- **Invalid status transition**: "Cannot change status from {current} to {target}"

### System Errors
- **Database connection failed**: "Unable to save invoice. Please try again."
- **PDF generation failed**: "Unable to generate PDF. Please try again."
- **Email sending failed**: "Unable to send email. Please check email settings."

## Testing Requirements

### Unit Tests
- Invoice creation with valid data
- Invoice validation with invalid data
- Tax calculation accuracy
- Status transition logic
- Currency conversion functions

### Integration Tests
- Complete invoice creation workflow
- Email sending with PDF attachment
- Status update with database persistence
- Search and filtering functionality

### End-to-End Tests
- Create invoice from UI
- Send invoice via email
- Mark invoice as paid
- Generate and download PDF

## Acceptance Criteria

### Functional Acceptance Criteria
- [ ] User can create invoice with all required fields
- [ ] Invoice number is auto-generated and unique
- [ ] Tax calculations are accurate
- [ ] Invoice can be sent via email with PDF attachment
- [ ] Status updates work correctly
- [ ] Search and filtering return correct results
- [ ] Multi-currency conversion works accurately

### Non-Functional Acceptance Criteria
- [ ] Invoice creation takes less than 2 seconds
- [ ] Interface works on mobile devices
- [ ] Form validation provides helpful error messages
- [ ] Data is preserved during network interruptions
- [ ] Security audit passes all checks

## Implementation Notes

### Phase 1 (MVP)
- Basic invoice creation and editing
- PDF generation
- Email sending
- Status tracking
- USD only (single currency)

### Phase 2 (Enhanced)
- Multi-currency support
- Advanced search and filtering
- Invoice templates
- Recurring invoices
- Payment integration

### Phase 3 (Advanced)
- Automated reminders
- Client portal
- Advanced reporting
- Integration with accounting software

## Dependencies

### External Services
- **ExchangeRate-API**: For currency conversion rates
- **Email Service**: For sending invoices (SendGrid, AWS SES, or similar)
- **PDF Generation**: Puppeteer or similar for PDF creation

### Internal Dependencies
- **Database Schema**: Invoice and InvoiceItem tables
- **Authentication**: Clerk integration for user context
- **File Storage**: For PDF storage and attachments
- **Notification System**: For overdue reminders

---

**Last Updated**: 2024-01-15
**Version**: 1.0.0
**Priority**: High
**Estimated Effort**: 2-3 weeks
