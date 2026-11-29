# GoTravel Backend Documentation

## Overview

GoTravel is a comprehensive travel booking backend built with NestJS and GraphQL. It provides APIs for flight search, booking, payment processing, user management, and agency/agent administration for a travel platform.

## Tech Stack

### Core Framework
- **NestJS** (v11.x) - Progressive Node.js framework for building efficient, reliable, and scalable server-side applications
- **GraphQL** (v16.x) with Apollo Server - API query language implementing a type system for data
- **TypeScript** (v5.x) - Typed superset of JavaScript

### Database
- **PostgreSQL** - Primary relational database
- **TypeORM** (v0.3.x) - Object-Relational Mapper for TypeScript/JavaScript

### Authentication & Security
- **JWT** (JSON Web Tokens) - Token-based authentication
- **Passport** with Google OAuth - Social authentication
- **bcrypt/bcryptjs** - Password hashing

### External Integrations
- **Sabre API** - Flight booking and search (BFM - Bargain Finder Max)
- **ConnectIPS** - Payment gateway (Nepal)
- **RabbitMQ** (BullMQ) - Message queue for async processing

### Additional Libraries
- **Handlebars** - Email template rendering
- **Nodemailer** - Email sending
- **PDF generation** - Invoice/ticket PDF creation
- **MinIO** - File storage (optional)
- **Redis** - Caching and pub/sub

---

## Project Structure

```
src/
├── admin/              # Admin user management
├── agency/             # Travel agency management
├── agent/              # Agent management
├── airport/            # Airport data
├── analytics/          # Analytics and reporting
├── auth/               # Authentication (JWT, Google OAuth)
├── banner/             # Banner management
├── bfm/                # Sabre BFM (flight search)
├── blogs/              # Blog content management
├── cms/                # Content management (email templates, bulk email)
├── commission/         # Commission management
├── common/             # Shared utilities, entities, schemas, guards
├── config/             # Configuration and migrations
├── contact/             # Contact form submissions
├── customize-booking/   # Custom booking requests
├── db/                 # Database module
├── discount/           # Discount/promotion management
├── faqs/               # FAQ management
├── graphql/             # GraphQL configuration
├── group-query/        # Group travel queries
├── heli/               # Helicopter booking
├── invoice/            # Invoice generation
├── json/                # Static JSON data (airlines, airports)
├── lfs/                # Last flight seat availability
├── notice/             # Notice board
├── notification/       # Notification management
├── payment/            # Payment processing (ConnectIPS, Wallet, Manual)
├── pdf/                # PDF generation
├── permissions/        # Role-based permissions
├── pnr/                # Passenger Name Record (booking core)
├── pnr-*/              # PNR sub-entities (baggage, passenger, price, tax, etc.)
├── refund/             # Refund processing
├── reversal/           # Transaction reversal
├── settlement/         # Agency/agent settlement
├── sitemap/            # Sitemap generation
├── statement/          # Financial statements
├── support/            # Customer support tickets
├── terms-privacy/      # Terms and privacy policy
├── ticket/              # Ticket issuance
├── tokens/              # Refresh token management
├── transaction/         # Transaction history
├── trip/                # Trip management
├── trip-query/          # Trip search queries
├── ttl/                # Time-to-live caching
├── unblock/             # User unblocking
├── upload/             # File upload handling
├── user/               # User management
└── xml/                # XML parsing (Sabre SOAP)
```

---

## Core Modules

### 1. Authentication (`/auth`)

**Features:**
- Email/password login
- Google OAuth 2.0 authentication
- JWT access and refresh tokens
- Two-factor authentication (TOTP)
- Password reset flow

**Key Schemas:**
- `LoginInput` - email, password, role
- `RefreshTokenInput` - refreshToken
- `TwoFactorAuthInput` - email, role, enable
- `GoogleLoginResponse` - accessToken, refreshToken, user

**User Roles:**
- `USER` - Regular customers
- `AGENT` - Travel agents
- `AGENCY` - Travel agencies
- `ADMIN` - Platform administrators

### 2. User Management (`/user`)

**Features:**
- User registration and profile management
- Account blocking/unblocking
- Travel document management
- Phone/email verification

**Key Entities:**
- `UserEntity` - extends CommonUserEntity with firstName, lastName, accountType, travelDocument

### 3. Flight Search - BFM (`/bfm`)

**Integration:**
- Sabre Bargain Finder Max API
- One-way, round-trip, and multi-city search
- Cabin class filtering
- Adult/child/infant passenger types

**Input:**
- Origin/destination airports
- Departure/return dates
- Passenger count by type
- Travel class (Economy, Business, First)

### 4. Booking - PNR (`/pnr`)

**Core Booking Flow:**
1. Create PNR with passenger details
2. Add flight segments
3. Add price and tax information
4. Process payment
5. Issue ticket

**Sub-Entities:**
- `PnrEntity` - Core booking record
- `PnrPassengerEntity` - Passenger details
- `PnrFlightDetailsEntity` - Flight segments
- `PnrPriceEntity` - Price breakdown
- `PnrTaxEntity` - Tax amounts
- `PnrBaggageEntity` - Baggage allowance
- `PnrContactPersonEntity` - Contact information

**PNR Status:**
- `PENDING` - Awaiting payment
- `CONFIRMED` - Paid and confirmed
- `CANCELLED` - Cancelled
- `REFUNDED` - Refunded

### 5. Ticketing (`/ticket`)

**Features:**
- Automatic ticket issuance after payment
- Sabre ticket generation
- E-ticket number assignment

### 6. Payment Processing (`/payment`)

**Payment Methods:**
- **ConnectIPS** - Nepal payment gateway integration
- **Wallet** - Prepaid wallet balance
- **Manual Payment** - Bank transfer verification

**Flow:**
1. Payment initiation
2. Payment validation/confirmation
3. Automatic ticket issuance on success
4. Invoice generation

### 7. Agency & Agent Management (`/agency`, `/agent`)

**Features:**
- Agency registration and approval
- Agent creation by agencies
- Commission configuration
- Settlement management
- Permission management

**Key Entities:**
- `AgencyEntity` - Agency details, commission rates
- `AgentEntity` - Agent details, assigned agency

### 8. Commission & Discount (`/commission`, `/discount`)

**Commission:**
- Per-agency commission rates
- Commission calculation for bookings

**Discounts:**
- Promotional discounts
- Markup management

### 9. Transaction Management (`/transaction`)

**Features:**
- Transaction history
- Credit/debit entries
- Wallet balance tracking
- Settlement calculations

### 10. Refund & Reversal (`/refund`, `/reversal`)

**Refund Processing:**
- Full refund requests
- Partial refund calculation
- Refund status tracking

**Reversal:**
- Transaction reversal for failed payments

---

## API Endpoints (GraphQL)

All APIs are exposed via GraphQL at `/graphql`. Below is a summary of key queries and mutations:

### Authentication
```graphql
# Login
mutation Login($input: LoginInput!) {
    login(input: $input) {
        success
        accessToken
        refreshToken
    }
}

# Refresh Token
mutation RefreshToken($input: RefreshTokenInput!) {
    refreshToken(input: $input) {
        accessToken
        refreshToken
    }
}

# Google Login
mutation GoogleLogin($input: GoogleAuthInput!) {
    googleLogin(input: $input) {
        accessToken
        refreshToken
        user { id, email, role }
    }
}
```

### Users
```graphql
# Create User
mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) { id }
}

# Get All Users (Admin)
query GetAllUsers($pagination: PaginationInput!) {
    getAllUsers(pagination: $pagination) {
        users { id, email, firstName, lastName }
        total
    }
}

# Update Profile
mutation UpdateUserProfile($input: UpdateUserProfileInput!) {
    updateUserProfile(input: $input) { id }
}
```

### Flight Search
```graphql
# Search Flights
query SearchFlights($input: BfmInput!) {
    searchFlights(input: $input) {
        flights {
            segments { origin, destination, departureTime, arrivalTime }
            price { totalPrice, currency }
        }
    }
}
```

### Booking
```graphql
# Create PNR
mutation CreatePnr($input: CreatePnrInput!) {
    createPnr(input: $input) {
        id
        pnrNo
        status
    }
}

# Get PNR
query GetPnr($id: String!) {
    getPnr(id: $id) {
        id
        pnrNo
        status
        passengers { firstName, lastName }
        flights { origin, destination }
        price { totalPrice }
    }
}
```

### Payment
```graphql
# Initiate Payment
mutation InitiatePayment($input: PaymentInput!) {
    initiatePayment(input: $input) {
        paymentUrl
        transactionId
    }
}

# Validate Payment
mutation ValidatePayment($input: ValidatePaymentInput!) {
    validatePayment(input: $input) {
        success
        message
    }
}
```

---

## Configuration

Environment variables (`.env`):

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=gotravel
DB_SYNC=false

# Application
NAMESPACE=development
PORT=3000
CORS_ORIGINS=*

# JWT
ACCESS_TOKEN_SECRET=your-secret
REFRESH_TOKEN_SECRET=your-refresh-secret
ACCESS_TOKEN_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# Sabre API
SABRE_CREDENTIALS=base64-encoded-credentials
SABRE_SOAP_API_URL=https://api.test.sabre.com
SABRE_REST_API_URL=https://api.test.sabre.com
SABRE_USERNAME=username
SABRE_PASSWORD=password
SABRE_ORG=organization

# ConnectIPS
CIPS_MERCHANT_ID=merchant-id
CIPS_USER_APP_ID=app-id
CIPS_APP_NAME=app-name
CIPS_MERCHANT_PASSWORD=password
CIPS_LOGIN_URL=https://connectips.com/login
CIPS_VALIDATION_URL=https://connectips.com/validate
CIPS_PFX_PATH=/path/to/certificate.pfx
CIPS_PFX_PASSWORD=password

# RabbitMQ
RMQ_URL=amqp://localhost:5672
RMQ_EMAIL_QUEUE=email_queue

# Email
EMAIL_FROM=noreply@gotravel.com
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=service@gotravel.com
EMAIL_PASS=password

# OAuth
GOOGLE_CLIENT_ID=client-id
GOOGLE_CLIENT_SECRET=client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

---

## Running the Application

```bash
# Install dependencies
pnpm install

# Run in development mode
pnpm run start:dev

# Build for production
pnpm run build

# Run in production
pnpm run start:prod

# Run database migrations
pnpm run typeorm:migrate

# Generate migration
pnpm run typeorm:generate -- -n MigrationName
```

---

## Database Schema Overview

### Main Entities

| Entity | Table | Description |
|--------|-------|-------------|
| UserEntity | users | User accounts |
| AgencyEntity | agencies | Travel agencies |
| AgentEntity | agents | Travel agents |
| PnrEntity | pnr | Bookings |
| PnrPassengerEntity | pnr_passengers | Booking passengers |
| PnrFlightDetailsEntity | pnr_flights | Flight segments |
| PnrPriceEntity | pnr_prices | Price breakdown |
| PnrTaxEntity | pnr_taxes | Tax amounts |
| TransactionEntity | transactions | Financial transactions |
| TicketEntity | tickets | Issued tickets |
| CommissionEntity | commissions | Agency commissions |
| DiscountEntity | discounts | Discounts/promotions |

---

## Key Utilities

### XML Parsing (`/xml/sabre`)
- Sabre SOAP message parsing
- Flight search response handling

### PDF Generation (`/pdf`)
- Invoice PDF creation
- Ticket PDF generation

### Email Templates (`/templates/emails`)
- Contact confirmation
- Password reset
- Booking confirmation
- Transaction notifications
- Two-factor authentication

### Common Utilities (`/common/utils`)
- Token generation and verification
- PNR booking utilities
- Date/time helpers

---

## Security Features

1. **JWT Authentication** - Access and refresh token mechanism
2. **Password Hashing** - bcrypt with 10 salt rounds
3. **Role-based Permissions** - Permission guards on sensitive endpoints
4. **Input Validation** - Class-validator with decorators
5. **Rate Limiting** - Configured via middleware
6. **CORS Configuration** - Configurable origins

---

## Error Handling

GraphQL errors are formatted with:
- `success`: boolean
- `message`: Error message
- `errorCode`: Error code (e.g., `UNAUTHENTICATED`, `BAD_USER_INPUT`)
- `details`: Additional error details

---