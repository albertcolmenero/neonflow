# API Documentation

This directory contains comprehensive documentation for NeonFlow's API endpoints, including request/response formats, error handling, and usage examples.

## Overview

NeonFlow uses a RESTful API design with the following characteristics:

- **Base URL**: `/api`
- **Authentication**: Clerk JWT tokens (handled automatically by middleware)
- **Response Format**: JSON with consistent error handling
- **HTTP Status Codes**: Standard REST status codes
- **Pagination**: Cursor-based pagination for large datasets

## API Endpoints

### Authentication
All API endpoints require authentication via Clerk middleware.

### Response Format

#### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Optional success message",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": { /* validation details */ },
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

#### Paginated Response
```json
{
  "success": true,
  "data": [ /* array of items */ ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "hasNext": true,
    "hasPrev": false
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Core Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/invoices` | GET, POST | Invoice management |
| `/api/invoices/[id]` | GET, PUT, DELETE | Individual invoice operations |
| `/api/expenses` | GET, POST | Expense tracking |
| `/api/expenses/[id]` | GET, PUT, DELETE | Individual expense operations |
| `/api/reports` | GET, POST | Report generation |
| `/api/currency/rates` | GET | Currency conversion rates |
| `/api/upload` | POST | File upload handling |

## Files

| File | Description |
|------|-------------|
| [`endpoints.md`](./endpoints.md) | Complete endpoint documentation |
| [`contracts.md`](./contracts.md) | Request/response schemas |
| [`error-handling.md`](./error-handling.md) | Error response patterns |
| [`examples.md`](./examples.md) | Usage examples and code snippets |

---

**Last Updated**: 2024-01-15
**API Version**: v1.0.0
