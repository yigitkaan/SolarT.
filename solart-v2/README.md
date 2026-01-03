# SolarT. v2

Next-generation renewable energy tender platform.

## Project Structure

```
solart-v2/
├── web/                    # Next.js 15 Frontend
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   ├── components/     # React components
│   │   ├── lib/            # Utility functions
│   │   └── styles/         # Global styles
│   └── package.json
│
├── api/                    # Go Backend
│   ├── cmd/api/            # Application entry point
│   ├── internal/
│   │   ├── domain/         # Entities & interfaces
│   │   ├── service/        # Business logic
│   │   ├── repository/     # Data access
│   │   ├── handler/        # HTTP controllers
│   │   ├── middleware/     # HTTP middlewares
│   │   └── dto/            # Request/Response DTOs
│   ├── pkg/                # Shared packages
│   │   ├── config/
│   │   ├── database/
│   │   └── logger/
│   └── migrations/         # SQL migrations
│
└── README.md
```

## Getting Started

### Frontend (Next.js)

```bash
cd web
npm install
npm run dev
# Open http://localhost:3000
```

### Backend (Go)

```bash
cd api
cp .env.example .env
# Edit .env with your database credentials
go run cmd/api/main.go
# API runs on http://localhost:8080
```

## Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State**: Zustand + TanStack Query
- **Forms**: React Hook Form + Zod

### Backend
- **Language**: Go 1.20+
- **Framework**: Gin
- **ORM**: GORM
- **Database**: PostgreSQL
- **Auth**: JWT
