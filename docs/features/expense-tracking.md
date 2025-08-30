# Expense Tracking Feature Specification

## Overview
The expense tracking system allows users to log business expenses, categorize them for tax purposes, upload receipts, and track deductible amounts with mileage calculation support.

## User Stories

### Primary User Stories
- **As a consultant**, I want to log business expenses so that I can track my spending
- **As a consultant**, I want to categorize expenses so that I can maximize tax deductions
- **As a consultant**, I want to upload receipts so that I have documentation for tax purposes
- **As a consultant**, I want automatic mileage calculations so that I don't have to manually calculate deductions
- **As a consultant**, I want to track deductible amounts so that I know how much I can claim on taxes

### Secondary User Stories
- **As a consultant**, I want to filter expenses by category so that I can analyze spending patterns
- **As a consultant**, I want expense reports so that I can prepare for tax season
- **As a consultant**, I want to tag expenses so that I can organize them flexibly

## Functional Requirements

### Expense Logging
**FR-EXP-001**: Users must be able to create expenses with the following fields:
- Amount and currency
- Category (predefined list)
- Description and vendor
- Expense date
- Location (optional)
- Tax deductibility flag
- Deduction percentage (for partial deductions)
- Notes and tags

**FR-EXP-002**: Expense categories must include:
- Travel: Flights, Mileage, Lodging, Meals
- Office: Rent, Utilities, Equipment, Supplies, Software, Internet
- Professional: Fees, Training, Licenses
- Marketing: Advertising, Events
- Insurance: Health, Business, Liability
- Vehicle: Lease, Maintenance, Fuel
- Home Office: Prorated business use
- Miscellaneous

**FR-EXP-003**: Users must be able to upload receipt images or PDFs

**FR-EXP-004**: System must validate expense amounts (positive numbers only)

**FR-EXP-005**: Expense dates cannot be in the future

### Mileage Tracking
**FR-EXP-006**: Users must be able to log mileage expenses with:
- Starting and ending locations
- Miles driven
- Trip purpose (business purpose for tax documentation)
- Round trip flag

**FR-EXP-007**: System must automatically calculate deduction using IRS standard mileage rate ($0.67/mile for 2024)

**FR-EXP-008**: Mileage calculation must be: miles × rate = deduction amount

**FR-EXP-009**: System must store mileage details separately for tax compliance

### Tax Deduction Management
**FR-EXP-010**: Users must be able to mark expenses as tax deductible

**FR-EXP-011**: System must support partial deductions (e.g., 50% home office)

**FR-EXP-012**: Home office expenses must support percentage-based calculations

**FR-EXP-013**: System must calculate deductible amount: total × (deduction % ÷ 100)

**FR-EXP-014**: Users must be able to view total deductible amounts by category

### Receipt Management
**FR-EXP-015**: Users must be able to upload multiple receipt files per expense

**FR-EXP-016**: Supported file types: JPG, PNG, PDF, HEIC

**FR-EXP-017**: Maximum file size: 10MB per file

**FR-EXP-018**: System must compress images to reduce storage costs

**FR-EXP-019**: Users must be able to view/download attached receipts

### Expense Organization
**FR-EXP-020**: Users must be able to add custom tags to expenses

**FR-EXP-021**: System must support filtering by multiple tags

**FR-EXP-022**: Users must be able to search expenses by description, vendor, or tags

**FR-EXP-023**: System must support bulk operations (delete, categorize, tag)

### Reporting and Analytics
**FR-EXP-024**: Users must be able to view expense summaries by:
- Date range (daily, weekly, monthly, yearly)
- Category
- Deductibility status
- Tags

**FR-EXP-025**: System must calculate:
- Total expenses
- Total deductible amounts
- Category breakdowns
- Monthly/yearly totals

**FR-EXP-026**: Users must be able to export expense data (CSV, PDF)

## Non-Functional Requirements

### Performance
**NFR-EXP-001**: Expense creation must complete within 1 second

**NFR-EXP-002**: Expense list must load within 500ms for up to 1000 expenses

**NFR-EXP-003**: File upload must complete within 5 seconds

**NFR-EXP-004**: Search queries must return results within 300ms

### Security
**NFR-EXP-005**: Receipt files must be encrypted at rest

**NFR-EXP-006**: Users can only access their own expenses and receipts

**NFR-EXP-007**: Financial data must be protected against unauthorized access

**NFR-EXP-008**: File uploads must be scanned for malware

### Usability
**NFR-EXP-009**: Mobile-friendly interface for logging expenses on the go

**NFR-EXP-010**: Auto-complete for vendor names and locations

**NFR-EXP-011**: Quick-add functionality for frequent expense types

**NFR-EXP-012**: Bulk receipt upload with automatic categorization

## Technical Specifications

### Data Models

#### Expense Entity
```typescript
interface Expense {
  id: string
  userId: string
  amount: Decimal
  currency: Currency
  category: ExpenseCategory
  description: string
  vendor?: string
  location?: string
  expenseDate: Date
  recordedAt: Date
  isTaxDeductible: boolean
  deductionPercentage: Decimal // 0-100
  isReimbursable: boolean
  reimbursementStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID'
  notes?: string
  tags: string[]
  createdAt: Date
  updatedAt: Date
}
```

#### Mileage Entity
```typescript
interface Mileage {
  id: string
  expenseId: string
  startingLocation: string
  endingLocation: string
  miles: Decimal
  rate: Decimal // IRS rate
  purpose: string // Business purpose
  roundTrip: boolean
}
```

#### Attachment Entity
```typescript
interface Attachment {
  id: string
  userId: string
  filename: string
  fileUrl: string
  fileSize: number
  mimeType: string
  expenseId?: string
  uploadedAt: Date
}
```

### API Endpoints

#### Create Expense
```
POST /api/expenses
Content-Type: application/json

Request Body:
{
  "amount": 250.00,
  "currency": "USD",
  "category": "TRAVEL_FLIGHTS",
  "description": "Flight to client meeting",
  "vendor": "United Airlines",
  "expenseDate": "2024-01-10",
  "isTaxDeductible": true,
  "deductionPercentage": 100,
  "tags": ["travel", "client-meeting"]
}
```

#### Create Mileage Expense
```
POST /api/expenses/mileage
Content-Type: application/json

Request Body:
{
  "startingLocation": "New York, NY",
  "endingLocation": "Boston, MA",
  "purpose": "Client meeting with Acme Corp",
  "roundTrip": false,
  "date": "2024-01-10",
  "notes": "Business development trip"
}
```

#### Upload Receipt
```
POST /api/upload
Content-Type: multipart/form-data

Form Data:
- file: receipt.jpg
- type: receipt
- expenseId: exp_123
```

### User Interface Components

#### Expense Form Component
- Category selection with icons
- Amount input with currency selection
- Date picker with validation
- Vendor auto-complete
- Tax deduction toggles
- Tag input with suggestions
- File upload for receipts

#### Mileage Calculator Component
- Location inputs with maps integration (optional)
- Miles calculation
- IRS rate display
- Business purpose input
- Automatic deduction calculation

#### Expense List Component
- Table/grid view with sorting
- Category filtering
- Date range filtering
- Search functionality
- Bulk actions (delete, tag, export)

#### Expense Summary Dashboard
- Monthly spending charts
- Category breakdowns
- Deduction totals
- Recent expenses list
- Quick-add buttons

### Business Rules

#### Expense Validation
1. Amount must be positive number
2. Expense date cannot be in the future
3. Category must be from predefined list
4. Deduction percentage must be 0-100
5. File size limit: 10MB
6. Supported formats: JPG, PNG, PDF, HEIC

#### Mileage Calculations
1. Use current IRS standard mileage rate ($0.67/mile for 2024)
2. Round trip doubles the miles but counts as one trip
3. Business purpose required for tax compliance
4. Rate updates automatically based on tax year

#### Tax Deduction Rules
1. Home office: Maximum 300 sq ft at reasonable percentage
2. Vehicle: Standard mileage OR actual expenses (not both)
3. Business meals: 50% deductible (automatically calculated)
4. Mixed-use expenses: Require percentage specification

#### File Upload Rules
1. Compress images >1MB to reduce storage
2. Generate thumbnails for quick preview
3. Store original + compressed versions
4. Scan for malware before storage
5. Automatic cleanup of orphaned files

## Error Handling

### Validation Errors
- **Invalid amount**: "Amount must be a positive number"
- **Future date**: "Expense date cannot be in the future"
- **Invalid file type**: "Only JPG, PNG, PDF files are allowed"
- **File too large**: "File size must be less than 10MB"
- **Missing business purpose**: "Business purpose is required for mileage expenses"

### System Errors
- **Upload failed**: "Failed to upload receipt. Please try again."
- **Storage full**: "Storage limit reached. Please contact support."
- **Calculation error**: "Unable to calculate deduction. Please check your inputs."

## Testing Requirements

### Unit Tests
- Expense creation with valid/invalid data
- Mileage calculation accuracy
- Tax deduction calculations
- File upload validation
- Category filtering logic

### Integration Tests
- Complete expense creation workflow
- File upload and storage
- Mileage expense with automatic calculation
- Bulk operations functionality

### End-to-End Tests
- Create expense with receipt upload
- Mileage expense entry
- Filter and search expenses
- Generate expense report
- Export expense data

## Implementation Phases

### Phase 1 (MVP)
- Basic expense creation and editing
- Category selection
- Receipt upload
- Simple search and filtering
- Basic reporting

### Phase 2 (Enhanced)
- Mileage tracking with automatic calculations
- Advanced tax deduction support
- Bulk operations
- Enhanced search and filtering
- Mobile optimization

### Phase 3 (Advanced)
- OCR receipt scanning
- Automatic categorization
- Integration with expense cards
- Advanced analytics
- Multi-user expense sharing

## Dependencies

### External Services
- **File Storage**: AWS S3, Cloudflare R2, or similar for receipt storage
- **Image Processing**: For compression and thumbnail generation
- **Maps API**: Optional for mileage calculation assistance

### Internal Dependencies
- **Database Schema**: Expense, Mileage, and Attachment tables
- **Authentication**: Clerk integration for user context
- **File Upload**: Multer or similar for handling uploads
- **Image Processing**: Sharp for image optimization

---

**Last Updated**: 2024-01-15
**Version**: 1.0.0
**Priority**: High
**Estimated Effort**: 2 weeks
