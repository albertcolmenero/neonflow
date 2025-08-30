# API Endpoints Documentation

This document provides detailed documentation for all NeonFlow API endpoints.

## Authentication

All API endpoints require authentication. The Clerk middleware automatically handles authentication and provides the current user context.

## Common Parameters

### Query Parameters
- `page`: Page number for pagination (default: 1)
- `limit`: Number of items per page (default: 10, max: 100)
- `sortBy`: Field to sort by
- `sortOrder`: Sort order ('asc' or 'desc', default: 'desc')

### Headers
- `Content-Type`: `application/json` for POST/PUT requests
- `Authorization`: Automatically handled by Clerk middleware

---

## Invoice Endpoints

### GET /api/invoices

Retrieve a paginated list of user invoices.

**Query Parameters:**
- `status` (optional): Filter by invoice status (`DRAFT`, `SENT`, `PAID`, `OVERDUE`)
- `clientName` (optional): Filter by client name (partial match)
- `dateFrom` (optional): Filter invoices from date (ISO 8601)
- `dateTo` (optional): Filter invoices to date (ISO 8601)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "inv_123",
      "invoiceNumber": "001",
      "clientName": "Acme Corp",
      "clientEmail": "billing@acme.com",
      "status": "SENT",
      "total": 1500.00,
      "currency": "USD",
      "issueDate": "2024-01-15T00:00:00Z",
      "dueDate": "2024-02-15T00:00:00Z",
      "createdAt": "2024-01-15T10:30:00Z",
      "items": [
        {
          "id": "item_123",
          "description": "Web Development Services",
          "quantity": 10,
          "unitPrice": 150.00,
          "lineTotal": 1500.00
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### POST /api/invoices

Create a new invoice.

**Request Body:**
```json
{
  "clientName": "Acme Corp",
  "clientEmail": "billing@acme.com",
  "clientPhone": "+1-555-0123",
  "clientAddress": {
    "street": "123 Business St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "currency": "USD",
  "issueDate": "2024-01-15",
  "dueDate": "2024-02-15",
  "items": [
    {
      "description": "Web Development Services",
      "quantity": 10,
      "unitPrice": 150.00
    }
  ],
  "notes": "Payment due within 30 days",
  "terms": "Net 30"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "inv_123",
    "invoiceNumber": "001",
    "clientName": "Acme Corp",
    "status": "DRAFT",
    "total": 1500.00,
    "subtotal": 1500.00,
    "taxAmount": 0.00,
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### GET /api/invoices/[id]

Retrieve a specific invoice by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "inv_123",
    "invoiceNumber": "001",
    "clientName": "Acme Corp",
    "clientEmail": "billing@acme.com",
    "status": "SENT",
    "total": 1500.00,
    "currency": "USD",
    "issueDate": "2024-01-15T00:00:00Z",
    "dueDate": "2024-02-15T00:00:00Z",
    "sentAt": "2024-01-15T11:00:00Z",
    "items": [...],
    "attachments": [...]
  }
}
```

### PUT /api/invoices/[id]

Update an existing invoice.

**Request Body:**
```json
{
  "clientName": "Updated Client Name",
  "status": "SENT",
  "dueDate": "2024-02-20"
}
```

**Notes:**
- Only draft invoices can be fully modified
- Status can be updated for any invoice
- Financial fields (totals, items) cannot be modified after sending

### DELETE /api/invoices/[id]

Delete an invoice.

**Notes:**
- Only draft invoices can be deleted
- Sent or paid invoices cannot be deleted (use void status instead)

---

## Expense Endpoints

### GET /api/expenses

Retrieve a paginated list of user expenses.

**Query Parameters:**
- `category` (optional): Filter by expense category
- `dateFrom` (optional): Filter expenses from date
- `dateTo` (optional): Filter expenses to date
- `vendor` (optional): Filter by vendor name

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "exp_123",
      "amount": 250.00,
      "currency": "USD",
      "category": "TRAVEL_FLIGHTS",
      "description": "Flight to client meeting",
      "vendor": "United Airlines",
      "expenseDate": "2024-01-10T00:00:00Z",
      "isTaxDeductible": true,
      "deductionPercentage": 100,
      "receiptUrl": "https://storage.example.com/receipt_123.pdf",
      "createdAt": "2024-01-10T15:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### POST /api/expenses

Create a new expense.

**Request Body:**
```json
{
  "amount": 250.00,
  "currency": "USD",
  "category": "TRAVEL_FLIGHTS",
  "description": "Flight to client meeting",
  "vendor": "United Airlines",
  "expenseDate": "2024-01-10",
  "location": "New York, NY",
  "isTaxDeductible": true,
  "deductionPercentage": 100,
  "notes": "Business meeting with Acme Corp",
  "tags": ["travel", "client-meeting"]
}
```

### GET /api/expenses/[id]

Retrieve a specific expense by ID.

### PUT /api/expenses/[id]

Update an existing expense.

### DELETE /api/expenses/[id]

Delete an expense.

---

## Report Endpoints

### GET /api/reports

Retrieve a list of saved reports.

### POST /api/reports

Generate a new report.

**Request Body:**
```json
{
  "name": "Q1 2024 Expense Summary",
  "type": "EXPENSE_SUMMARY",
  "dateRange": {
    "startDate": "2024-01-01",
    "endDate": "2024-03-31"
  },
  "filters": {
    "categories": ["TRAVEL_FLIGHTS", "TRAVEL_LODGING"],
    "minAmount": 100
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "rpt_123",
    "name": "Q1 2024 Expense Summary",
    "type": "EXPENSE_SUMMARY",
    "data": {
      "totalExpenses": 2500.00,
      "totalDeductible": 2250.00,
      "byCategory": {
        "TRAVEL_FLIGHTS": 1200.00,
        "TRAVEL_LODGING": 800.00,
        "OFFICE_SUPPLIES": 500.00
      },
      "monthlyBreakdown": [...]
    },
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

## Currency Endpoints

### GET /api/currency/rates

Get current currency exchange rates.

**Query Parameters:**
- `base` (optional): Base currency (default: USD)
- `symbols` (optional): Comma-separated list of target currencies

**Response:**
```json
{
  "success": true,
  "data": {
    "base": "USD",
    "rates": {
      "EUR": 0.85,
      "GBP": 0.73,
      "JPY": 110.50,
      "CAD": 1.25
    },
    "lastUpdated": "2024-01-15T12:00:00Z"
  }
}
```

### POST /api/currency/convert

Convert an amount between currencies.

**Request Body:**
```json
{
  "amount": 1000.00,
  "from": "USD",
  "to": "EUR"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "amount": 1000.00,
    "from": "USD",
    "to": "EUR",
    "convertedAmount": 850.00,
    "rate": 0.85,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

---

## File Upload Endpoints

### POST /api/upload

Upload a file (receipt, invoice attachment).

**Content-Type:** `multipart/form-data`

**Form Fields:**
- `file`: The file to upload
- `type`: File type (`receipt`, `invoice`, `other`)
- `entityId` (optional): Associated entity ID
- `entityType` (optional): Associated entity type (`invoice`, `expense`)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "att_123",
    "filename": "receipt_001.pdf",
    "fileUrl": "https://storage.example.com/receipt_001.pdf",
    "fileSize": 245760,
    "mimeType": "application/pdf",
    "uploadedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

## Error Handling

All endpoints follow consistent error handling patterns. See [`error-handling.md`](./error-handling.md) for detailed error codes and responses.

### Common Error Codes
- `VALIDATION_ERROR`: Invalid request data
- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `RATE_LIMITED`: Too many requests
- `INTERNAL_ERROR`: Server error

---

## Rate Limiting

- **Authenticated requests**: 1000 requests per hour per user
- **File uploads**: 50 uploads per hour per user
- **Report generation**: 20 reports per hour per user

Rate limit headers are included in all responses:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
```

---

**Last Updated**: 2024-01-15
**API Version**: v1.0.0
