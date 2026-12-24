# EventHive API

EventHive is a RESTful backend API for managing events, ticket bookings, user authentication, and role-based authorization.

## Project Links

- **Live API:** https://eventhive-one-chi.vercel.app
- **GitHub:** https://github.com/mujahidulsiyam/EventHive.git
- **Interview Video:** https://drive.google.com/file/d/1eKrxZ2iS1U8CSWEVgz39hIMvCk5_Xyl-/view?usp=sharing

## Technology Stack

- Node.js & Express.js 5
- TypeScript & ESM
- PostgreSQL (NeonDB)
- JWT & bcrypt
- Zod
- tsup

## Installation and Setup

Clone the repository and install dependencies:

```bash
git clone https://github.com/mujahidulsiyam/EventHive.git
cd eventhive-api
npm install
```

Create a `.env` file following `.env.example`:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Start the development server:

```bash
npm run dev
```

Build and start for production:

```bash
npm run build
npm start
```

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/v1/auth/signup | Public |
| POST | /api/v1/auth/login | Public |
| POST | /api/v1/events | Organizer |
| GET | /api/v1/events | Public |
| GET | /api/v1/events/:id | Public |
| PATCH | /api/v1/events/:id | Event owner |
| DELETE | /api/v1/events/:id | Event owner |
| POST | /api/v1/bookings | Authenticated |
| GET | /api/v1/bookings | Authenticated |
| PATCH | /api/v1/bookings/:id/cancel | Booking owner |

## Request Bodies

### Signup

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

### Login

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

### Create Event

```json
{
  "title": "TypeScript Workshop",
  "description": "Learn TypeScript",
  "category": "tech",
  "date": "2027-12-10T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 50,
  "price": 1500
}
```

### Update Event

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

### Book Tickets

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

## Authentication

Protected endpoints require a JWT token.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Raw JWT tokens are also accepted.

## Response Format

Success:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Error message"
}
```

Validation errors additionally include an `errors` array.

## Features

- Secure authentication and password hashing
- Role-based access control
- Event management and search
- Ticket booking and cancellation
- Automatic seat and price calculation
- PostgreSQL transactions
- Centralized error handling

## Author

Mujahidul Islam
