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
