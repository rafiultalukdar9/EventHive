# EventHive - Event & Ticket Booking Platform

EventHive is a modular REST API for organizing community events and managing ticket reservations. It provides secure authentication, role-based access control, event management, and automated booking and seat inventory operations.

Built with TypeScript, Express.js, and PostgreSQL, the project follows a feature-based layered architecture designed for maintainability, security, and reliable data management.

## Key Features

- User registration and login with bcrypt password hashing.
- JWT authentication and role-based authorization.
- Attendee and Organizer account management.
- Complete event CRUD operations.
- Public event browsing and case-insensitive search.
- Ticket booking with automatic price calculation.
- Real-time seat availability management.
- Personal booking history and cancellation.
- Event ownership and booking permission checks.
- Centralized error handling and parameterized SQL queries.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| TypeScript | Strict type-safe development |
| Express.js 5 | REST API framework |
| PostgreSQL | Relational database |
| pg (Pool) | Database connection |
| bcrypt | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment configuration |

## Architecture

EventHive follows a feature-based layered architecture.

`Route → Middleware → Controller → Service → Database`

Each module maintains its own responsibilities, keeping routing, request handling, business logic, and database operations organized.

### Project Structure

```text
EventHive/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── index.d.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── utils/
│   │   ├── appError.ts
│   │   └── sendResponse.ts
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## User Roles

| Permission | Attendee | Organizer |
|---|---|---|
| Register and login | Yes | Yes |
| Browse and search events | Yes | Yes |
| Book tickets | Yes | Yes* |
| Manage own bookings | Yes | Yes |
| Create events | No | Yes |
| Update own events | No | Yes |
| Delete own events | No | Yes |

*Organizers cannot book tickets for their own events.*

## Database Overview

EventHive uses three relational PostgreSQL tables.

| Table | Purpose | Important Fields |
|---|---|---|
| users | Account and authentication data | id, name, email, password, role |
| events | Event and seat inventory | title, category, date, total_seats, available_seats, price, organizer_id |
| bookings | Ticket reservation records | event_id, attendee_id, tickets_booked, total_price, status |

**Database Integrity:**
- Primary keys, foreign keys, UNIQUE, NOT NULL, and CHECK constraints.
- Automatic creation and update timestamps.
- Referential integrity between users, events, and bookings.
- Confirmed bookings prevent event deletion.
- Cancelled bookings are removed when their event is deleted.

## Installation & Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/eventhive-api.git
cd EventHive
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

See `.env.example` for the required configuration format.

### 4. Run Development Server

```bash
npm run dev
```

### 5. Build and Start Production Server

```bash
npm run build
npm start
```

## Authentication

Protected endpoints require a valid JWT in the `Authorization` header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts the raw token:

```http
Authorization: YOUR_JWT_TOKEN
```

JWT payload contains the authenticated user's `id` and `role`. Authentication middleware verifies the token and attaches the decoded information to `req.user`.

## API Documentation

**Base URL**

Local:
```text
http://localhost:5000/api/v1
```

Production:
```text
https://eventhive-api.onrender.com/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register an attendee or organizer |
| POST | `/auth/login` | Public | Login and receive JWT token |

**Signup Request**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

Role is optional and defaults to `attendee`.

**Login Request**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

### Event Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events` | Organizer | Create an event |
| GET | `/events` | Public | Retrieve all events |
| GET | `/events?search=TypeScript` | Public | Search by title or description |
| GET | `/events/:id` | Public | Retrieve event with organizer details |
| PATCH | `/events/:id` | Event Owner | Update own event |
| DELETE | `/events/:id` | Event Owner | Delete event without confirmed bookings |

**Create Event Request**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**Update Event Request**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Only provided fields are updated.

**Event Rules**
- Only organizers can create events.
- Organizers can modify only their own events.
- Available seats are initialized from total seats.
- Seat availability is recalculated when total capacity changes.
- Total seats cannot be lower than confirmed tickets sold.
- Price changes affect future bookings only.
- Events with confirmed bookings cannot be deleted.

### Booking Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Authenticated | Book event tickets |
| GET | `/bookings` | Authenticated | Retrieve personal booking history |
| PATCH | `/bookings/:id/cancel` | Booking Owner | Cancel an existing booking |

**Create Booking Request**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Booking Rules**
- Attendees and organizers can book tickets.
- Organizers cannot book their own events.
- Events must not have passed.
- Available seats must be sufficient.
- Total price is calculated automatically.
- Successful bookings reduce available seats.
- Users can access only their own booking history.
- Cancellation restores reserved seats.
- Already cancelled or past-event bookings cannot be cancelled.

## API Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

### HTTP Status Codes

| Code | Description |
|---|---|
| 200 | Successful GET, PATCH, or DELETE |
| 201 | Resource created |
| 400 | Validation or business-rule failure |
| 401 | Missing or invalid authentication |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Duplicate or conflicting state |
| 500 | Internal server error |

## Security & Data Integrity

- Passwords are stored as bcrypt hashes.
- JWT protects authenticated routes.
- Role and ownership checks restrict unauthorized operations.
- Parameterized SQL queries prevent SQL injection.
- PostgreSQL constraints maintain relational integrity.
- Environment variables protect sensitive configuration.
- Centralized error handling prevents exposure of internal errors.

<!-- ## Technical Interview Video

As part of the assignment requirements, this video covers two selected topics from the technical interview question list:

**01. JWT Authentication Flow**

An overview of how JSON Web Tokens enable stateless authentication, how tokens are generated and verified, and how Express middleware securely handles authentication for protected routes.

**02. Role-Based Authorization (RBAC)**

An explanation of how role-based access control is implemented in Express middleware to manage user permissions, enforce organizer-only operations, and ensure event ownership. -->

## Deployment & Submission

| Resource | URL |
|---|---|
| Live Backend API | https://event-hive-three-kappa.vercel.app |
| GitHub Repository | https://github.com/rafiultalukdar9/EventHive.git |
<!-- | Technical Interview Video | [Watch Video](https://drive.google.com/drive/folders/1Sd_lNyQin0Zj9JFNr104S0bM9p5fKgmJ?usp=drive_link) | -->

## Author

**Rafiul Talukdar**