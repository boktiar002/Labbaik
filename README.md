# Labbaik | Hajj & Umrah Management System

Labbaik is a full-stack web application designed to manage the operations of a Hajj and Umrah travel agency. It provides a centralized platform for managing pilgrimage packages, bookings, payments, group leaders, pilgrims and travel activities.

## Academic Information

- Course: Advanced Programming in Web Technology (CSC4161)
- Section: E
- Team: Md. Abir Ahmed and Mir Md. Boktiar Parvez

## Features

### Administrator

- Dashboard with booking, seat availability and payment statistics
- Pilgrimage package management
- Service catalogue management
- Pilgrim and group leader account management
- Booking creation, modification and cancellation
- Visa status management
- Payment recording, correction and deletion
- Printable payment receipts
- Profile editing and password changes

### Group Leader

- Assigned package dashboard
- Assigned pilgrim information
- Package itinerary management
- Announcement management
- Profile editing and password changes

### Pilgrim

- Account registration and authentication
- Personal booking dashboard
- Booking details and visa status
- Payment history and outstanding balances
- Printable payment receipts
- Trip itinerary and announcements
- Profile editing and password changes

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL |
| ORM | TypeORM |
| API communication | Axios, TanStack React Query |
| Validation | Zod, class-validator |
| Authentication | JWT, HTTP-only cookies, role-based guards |
| Package manager | pnpm |
| Version control | Git and GitHub |

## Repository Structure

```text
Labbaik/
├── backend/
│   ├── src/
│   │   ├── common/
│   │   ├── config/
│   │   ├── database/
│   │   ├── modules/
│   │   └── providers/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── config/
│   │   ├── interfaces/
│   │   ├── lib/
│   │   └── Resources/
│   └── package.json
└── README.md
```

## Local Installation

### Prerequisites

- Node.js 24
- pnpm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/boktiar002/Labbaik.git
cd Labbaik
```

Use the completed integrated revision.

### 2. Configure the Backend

```powershell
cd backend
pnpm.cmd install --frozen-lockfile
Copy-Item .env.example .env
```

Configure the PostgreSQL credentials, database name, JWT secret, cookie secret and frontend URL in `.env`.

Create a local PostgreSQL database named `labbaik` using psql or pgAdmin.

Set a private development `SEED_PASSWORD` containing at least 12 characters and no more than 72 UTF-8 bytes.

Build the backend, apply migrations and seed development data:

```powershell
pnpm.cmd run build
pnpm.cmd exec typeorm migration:run -d dist/database/data-source.js
pnpm.cmd run seeder:run
pnpm.cmd run start:prod
```

Backend URL: http://localhost:4000/api

Health check: http://localhost:4000/api/health

### 3. Configure the Frontend

Open another terminal in the project directory:

```powershell
cd frontend
pnpm.cmd install --frozen-lockfile
Copy-Item .env.example .env.local
pnpm.cmd run dev
```

Frontend URL: http://localhost:3000

For a production build:

```powershell
pnpm.cmd run build
pnpm.cmd run start
```

On Linux or macOS, use `pnpm` instead of `pnpm.cmd`.

## Development Accounts

| Role | Email |
|---|---|
| Administrator | admin@labbaik.com |
| Group Leader | leader@labbaik.com |
| Pilgrim | pilgrim@labbaik.com |

Newly seeded accounts use the locally configured SEED_PASSWORD. These accounts are intended for development and demonstration only.

## Database Design

The system uses eight application tables:

- users
- packages
- services
- package_services
- bookings
- payments
- itinerary_items
- announcements

TypeORM migrations manage the database schema. Automatic schema synchronization is disabled.

## Security

- Role-based authorization for administrators, group leaders and pilgrims
- Password hashing using bcrypt
- JWT authentication through HTTP-only session cookies
- Backend request validation
- Booking and payment transaction handling
- Ownership and access restrictions
- Environment-based configuration

Never commit database passwords, JWT secrets or private environment files.

## Team Contributions

### Md. Abir Ahmed

- Shared frontend components and interfaces
- Booking and payment backend modules
- Itinerary, announcement and dashboard backend modules
- Frontend API resource integration
- Booking and payment management
- Printable receipts
- Group leader and pilgrim interfaces
- Account and profile management
- Integration testing and documentation

### Mir Md. Boktiar Parvez

- Backend project initialization
- PostgreSQL and TypeORM configuration
- Authentication and authorization
- User, service and package management
- Shared frontend API configuration
- Application layouts and authentication interfaces
- Backend and frontend integration
- Database migrations and development seeding

Both members collaborated on full-stack integration and system testing.

## Project Status

The application has passed local backend and frontend compilation,
frontend ESLint checks, database migration and development seeding,
and manual integration testing across the three user roles.

This repository is an academic project intended for local demonstration.

