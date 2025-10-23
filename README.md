# Room Booking Application

**Live Demo:** https://fe-demmo.vercel.app/room/listing

A modern room booking system built with Next.js 14, React Query, and Django REST Framework. Features include room browsing, booking management, Stripe payment integration, and role-based access control.

## Test Accounts

For testing purposes, you can use the following accounts:

**Regular User Account:**
- Email: `longtran20014@gmail.com`
- Password: `123456Long`

**Staff/Admin Account:**
- Email: `admin@gmail.com`
- Password: `123456Long`

## Overview

This application provides a complete room booking solution with:

- **User Authentication**: Secure login/register with JWT tokens and httponly refresh cookies
- **Room Browsing**: Browse available rooms
- **Booking System**: Create bookings with time slot selection and guest management
- **Payment Integration**: Stripe payment processing
- **Staff Dashboard**: Admin interface for managing all bookings (staff-only access)
- **Role-Based Access**: Different permissions for regular users and staff members
- **Auto Token Refresh**: Automatic access token refresh on 401 errors

## Pages & Features

### Public Pages
- **[/login](http://localhost:3000/login)** - User login with email/password
- **[/register](http://localhost:3000/register)** - New user registration

### Protected Pages (Require Authentication)
- **[/room/listing](http://localhost:3000/room/listing)** - Browse all available rooms
- **[/checkout](http://localhost:3000/checkout?booking_id=xxx)** - Complete booking payment with Stripe
- **[/booking-success](http://localhost:3000/booking-success?booking_id=xxx)** - Booking confirmation page

### Staff-Only Pages (Require Authentication + Staff Role)
- **[/dashboard/bookings](http://localhost:3000/dashboard/bookings)** - View and manage all bookings

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **React Query (TanStack Query)** - Server state management
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - UI component library
- **Stripe** - Payment processing
- **React Hook Form + Zod** - Form handling and validation

### Backend
- **Django REST Framework** - API backend
- **JWT Authentication** - Token-based auth with refresh tokens
- **PostgreSQL** - Database (assumed)

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Django backend running (see backend repository)

### Environment Variables

1. Copy the example environment file:
```bash
cp .env.local.example .env.local
```

2. Update the following variables in `.env.local`:

```env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api

# Stripe Configuration (Get from Stripe Dashboard)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
```

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

Build the application:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

## Project Structure

```
booking_room/
├── app/                          # Next.js App Router pages
│   ├── components/              # Shared components
│   │   ├── app-header.tsx      # Navigation header with auth
│   │   └── authForm.tsx        # Reusable auth form
│   ├── login/                   # Login page
│   ├── register/                # Registration page
│   ├── room/listing/            # Room listing page
│   ├── checkout/                # Payment checkout page
│   ├── booking-success/         # Booking confirmation page
│   ├── dashboard/bookings/      # Staff dashboard
│   └── protected-layout-new.tsx # Auth & role protection wrapper
├── components/ui/               # shadcn/ui components
├── lib/hooks/                   # Custom React hooks
│   ├── use-auth.ts             # Auth hooks (login, logout, register)
│   └── use-rooms.ts            # Room & booking hooks
├── database/
│   └── index.ts                # Centralized API fetch with auto-refresh
└── public/                      # Static assets
```

## Key Features Explained

### Authentication Flow
1. User logs in → receives access token (localStorage) + refresh token (httponly cookie)
2. Access token sent with each API request via `Authorization: Bearer` header
3. On 401 error → automatically calls refresh endpoint to get new access token
4. If refresh fails → redirect to login page

### Protected Routes
- `ProtectedLayout` component checks for `access_token` in localStorage
- `requireAuth` prop enables authentication check
- `requireStaff` prop enables staff role check
- Redirects to login with callback URL for post-login navigation

### API Integration
- Centralized `apiFetch()` function in `database/index.ts`
- Handles automatic token refresh on 401 errors
- Always sends cookies with `credentials: 'include'`
- Custom hooks use React Query for caching and state management

## API Endpoints (Backend)

- `POST /api/login/` - User login
- `POST /api/register/` - User registration
- `POST /api/logout/` - User logout (clears refresh cookie)
- `POST /api/token/refresh-cookie/` - Refresh access token
- `GET /api/rooms` - List all rooms
- `GET /api/rooms/:id` - Get single room
- `POST /api/bookings/` - Create booking
- `GET /api/bookings/:id` - Get booking details
- `GET /api/bookings/all` - Get all bookings (staff only)
- `POST /api/payment-intent/` - Create Stripe payment intent

## License

This project is licensed under the MIT License.
