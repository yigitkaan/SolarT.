#!/bin/bash

# ============================================================================
# SolarT. v2 - Project Setup Script
# ============================================================================
# This script initializes the entire SolarT. v2 project structure including:
#   - Next.js 15 Frontend (App Router, TypeScript, Tailwind)
#   - Go Backend (Clean Architecture)
#
# USAGE:
#   chmod +x setup_solart_v2.sh
#   ./setup_solart_v2.sh
#
# PREREQUISITES:
#   - Node.js 18+ and npm
#   - Go 1.20+
# ============================================================================

set -e  # Exit immediately if a command exits with a non-zero status

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$SCRIPT_DIR"

echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}   SolarT. v2 - Project Initialization     ${NC}"
echo -e "${BLUE}============================================${NC}"
echo ""

# ============================================================================
# STEP 1: Verify Prerequisites
# ============================================================================
echo -e "${YELLOW}[1/5] Checking prerequisites...${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed.${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi
NODE_VERSION=$(node -v)
echo -e "  ✓ Node.js found: ${GREEN}$NODE_VERSION${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}Error: npm is not installed.${NC}"
    exit 1
fi
NPM_VERSION=$(npm -v)
echo -e "  ✓ npm found: ${GREEN}$NPM_VERSION${NC}"

# Check Go
if ! command -v go &> /dev/null; then
    echo -e "${RED}Error: Go is not installed.${NC}"
    echo "Please install Go 1.20+ from https://go.dev/dl/"
    exit 1
fi
GO_VERSION=$(go version | awk '{print $3}')
echo -e "  ✓ Go found: ${GREEN}$GO_VERSION${NC}"

echo ""

# ============================================================================
# STEP 2: Create Directory Structure
# ============================================================================
echo -e "${YELLOW}[2/5] Creating directory structure...${NC}"

# Create web directory (will be populated by create-next-app)
mkdir -p "$PROJECT_ROOT/web"

# Create Go backend Clean Architecture structure
mkdir -p "$PROJECT_ROOT/api/cmd/api"           # Application entry point
mkdir -p "$PROJECT_ROOT/api/internal/domain"    # Entities, interfaces, value objects
mkdir -p "$PROJECT_ROOT/api/internal/service"   # Business logic / use cases
mkdir -p "$PROJECT_ROOT/api/internal/repository" # Database access implementations
mkdir -p "$PROJECT_ROOT/api/internal/handler"   # HTTP handlers (controllers)
mkdir -p "$PROJECT_ROOT/api/internal/middleware" # HTTP middlewares (auth, logging)
mkdir -p "$PROJECT_ROOT/api/internal/dto"       # Data Transfer Objects (requests/responses)
mkdir -p "$PROJECT_ROOT/api/pkg/config"         # Configuration loading
mkdir -p "$PROJECT_ROOT/api/pkg/database"       # Database connection utilities
mkdir -p "$PROJECT_ROOT/api/pkg/logger"         # Logging utilities
mkdir -p "$PROJECT_ROOT/api/pkg/validator"      # Request validation utilities
mkdir -p "$PROJECT_ROOT/api/migrations"         # Database migrations

echo -e "  ✓ Created ${GREEN}api/${NC} with Clean Architecture structure"
echo ""

# ============================================================================
# STEP 3: Initialize Next.js 15 Frontend
# ============================================================================
echo -e "${YELLOW}[3/5] Initializing Next.js 15 frontend...${NC}"
echo "  This may take a few minutes..."

cd "$PROJECT_ROOT/web"

# Initialize Next.js with:
#   --typescript     : Enable TypeScript
#   --tailwind       : Enable Tailwind CSS
#   --eslint         : Enable ESLint
#   --app            : Use App Router (not Pages Router)
#   --src-dir        : Use src/ directory
#   --import-alias   : Set import alias to @/*
#   --use-npm        : Use npm instead of yarn
#   --yes            : Skip all prompts (non-interactive)
npx create-next-app@latest . \
    --typescript \
    --tailwind \
    --eslint \
    --app \
    --src-dir \
    --import-alias "@/*" \
    --use-npm \
    --yes

echo -e "  ✓ Next.js 15 initialized"

# Install additional dependencies for the project
echo -e "${YELLOW}  Installing additional frontend dependencies...${NC}"
npm install \
    zustand \
    @tanstack/react-query \
    react-hook-form \
    @hookform/resolvers \
    zod \
    date-fns \
    lucide-react \
    class-variance-authority \
    clsx \
    tailwind-merge \
    sonner \
    axios

echo -e "  ✓ Additional dependencies installed"
echo ""

cd "$PROJECT_ROOT"

# ============================================================================
# STEP 4: Initialize Go Backend Module
# ============================================================================
echo -e "${YELLOW}[4/5] Initializing Go backend module...${NC}"

cd "$PROJECT_ROOT/api"

# Initialize Go module
go mod init github.com/solart-v2/api

# Install core Go dependencies
go get github.com/gin-gonic/gin           # Web framework
go get gorm.io/gorm                        # ORM
go get gorm.io/driver/postgres             # PostgreSQL driver
go get github.com/golang-jwt/jwt/v5        # JWT authentication
go get github.com/google/uuid              # UUID generation
go get github.com/go-playground/validator/v10  # Struct validation
go get github.com/sirupsen/logrus          # Structured logging
go get github.com/joho/godotenv            # .env file loading
go get github.com/rs/cors                  # CORS middleware

echo -e "  ✓ Go module initialized with dependencies"

# Create main.go entry point
cat > "$PROJECT_ROOT/api/cmd/api/main.go" << 'EOF'
package main

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize Gin router
	r := gin.Default()

	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "healthy",
			"service": "solart-v2-api",
		})
	})

	// API v1 routes (to be expanded)
	v1 := r.Group("/api/v1")
	{
		v1.GET("/ping", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"message": "pong"})
		})
	}

	// Start server
	log.Println("Starting SolarT. API server on :8080...")
	if err := r.Run(":8080"); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
EOF

echo -e "  ✓ Created main.go entry point"

# Create .env.example file
cat > "$PROJECT_ROOT/api/.env.example" << 'EOF'
# Server Configuration
PORT=8080
GIN_MODE=debug

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=solart_v2
DB_SSLMODE=disable

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRY_HOURS=24
EOF

echo -e "  ✓ Created .env.example"

# Create .gitignore for api
cat > "$PROJECT_ROOT/api/.gitignore" << 'EOF'
# Binaries
*.exe
*.exe~
*.dll
*.so
*.dylib
bin/

# Test binary
*.test

# Output of the go coverage tool
*.out

# Dependency directories
vendor/

# Environment files
.env
.env.local

# IDE
.idea/
.vscode/
*.swp
*.swo

# OS
.DS_Store
EOF

echo -e "  ✓ Created .gitignore"
echo ""

cd "$PROJECT_ROOT"

# ============================================================================
# STEP 5: Create Utility Files
# ============================================================================
echo -e "${YELLOW}[5/5] Creating utility files...${NC}"

# Create a README for the project
cat > "$PROJECT_ROOT/README.md" << 'EOF'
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
EOF

echo -e "  ✓ Created README.md"

# Create a Makefile for common tasks
cat > "$PROJECT_ROOT/Makefile" << 'EOF'
.PHONY: dev-web dev-api dev build test

# Run frontend development server
dev-web:
	cd web && npm run dev

# Run backend development server
dev-api:
	cd api && go run cmd/api/main.go

# Run both in parallel (requires GNU Make 4.0+)
dev:
	@echo "Starting development servers..."
	@echo "Frontend: http://localhost:3000"
	@echo "Backend:  http://localhost:8080"
	@$(MAKE) -j2 dev-web dev-api

# Build frontend for production
build-web:
	cd web && npm run build

# Build backend binary
build-api:
	cd api && go build -o bin/api cmd/api/main.go

# Run all tests
test:
	cd web && npm test
	cd api && go test ./...

# Format code
fmt:
	cd api && go fmt ./...

# Tidy Go modules
tidy:
	cd api && go mod tidy
EOF

echo -e "  ✓ Created Makefile"

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}   Setup Complete!                         ${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo -e "Next steps:"
echo -e "  1. ${BLUE}cd web && npm run dev${NC}       # Start frontend on :3000"
echo -e "  2. ${BLUE}cd api && go run cmd/api/main.go${NC}   # Start backend on :8080"
echo ""
echo -e "Or use the Makefile:"
echo -e "  ${BLUE}make dev${NC}                       # Start both servers"
echo ""
