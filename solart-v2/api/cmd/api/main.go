package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"github.com/rs/cors"
	"github.com/solart-v2/api/internal/domain"
	"github.com/solart-v2/api/internal/handler"
	"github.com/solart-v2/api/internal/middleware"
	"github.com/solart-v2/api/internal/repository"
	"github.com/solart-v2/api/internal/service"
	"github.com/solart-v2/api/pkg/auth"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func main() {
	// Load .env file (if exists)
	_ = godotenv.Load()

	// Get configuration from environment
	port := getEnv("PORT", "8080")
	dbHost := getEnv("DB_HOST", "localhost")
	dbPort := getEnv("DB_PORT", "5432")
	dbUser := getEnv("DB_USER", "postgres")
	dbPassword := getEnv("DB_PASSWORD", "password")
	dbName := getEnv("DB_NAME", "solart_v2")
	dbSSLMode := getEnv("DB_SSLMODE", "disable")
	jwtSecret := getEnv("JWT_SECRET", "your-super-secret-jwt-key-change-in-production")
	jwtExpiryHours := 24

	// Database connection string
	dsn := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s TimeZone=UTC",
		dbHost, dbUser, dbPassword, dbName, dbPort, dbSSLMode,
	)

	// Connect to database
	log.Println("Connecting to database...")
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	log.Println("Database connected successfully!")

	// Run auto migrations
	log.Println("Running database migrations...")
	if err := db.AutoMigrate(
		&domain.User{},
		&domain.Offer{},
	); err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}
	log.Println("Migrations completed!")

	// Initialize JWT Manager
	jwtManager := auth.NewJWTManager(jwtSecret, jwtExpiryHours)

	// Initialize repositories
	userRepo := repository.NewUserRepository(db)
	offerRepo := repository.NewOfferRepository(db)

	// Initialize services
	authService := service.NewAuthService(userRepo, jwtManager)
	offerService := service.NewOfferService(offerRepo)

	// Initialize handlers
	authHandler := handler.NewAuthHandler(authService)
	offerHandler := handler.NewOfferHandler(offerService)

	// Initialize Gin router
	gin.SetMode(getEnv("GIN_MODE", "debug"))
	r := gin.Default()

	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":    "healthy",
			"service":   "solart-v2-api",
			"timestamp": time.Now().UTC().Format(time.RFC3339),
		})
	})

	// API v1 routes
	v1 := r.Group("/api/v1")
	{
		// Ping endpoint
		v1.GET("/ping", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"message": "pong"})
		})

		// Auth middleware
		authMiddleware := middleware.AuthMiddleware(jwtManager)

		// Optional auth middleware (sets userID if token present, but doesn't require it)
		optionalAuthMiddleware := func(c *gin.Context) {
			authHeader := c.GetHeader("Authorization")
			if authHeader != "" {
				// Try to extract token, but don't fail if invalid
				if len(authHeader) > 7 && authHeader[:7] == "Bearer " {
					tokenString := authHeader[7:]
					if claims, err := jwtManager.Validate(tokenString); err == nil {
						c.Set("userID", claims.UserID)
						c.Set("userRole", claims.Role)
					}
				}
			}
			c.Next()
		}

		// Register routes
		authHandler.RegisterRoutes(v1, authMiddleware)
		offerHandler.RegisterRoutes(v1, authMiddleware, optionalAuthMiddleware)
	}

	// Setup CORS
	corsHandler := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:3000", "http://127.0.0.1:3000"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposedHeaders:   []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * 60 * 60, // 12 hours
	})

	// Create HTTP server with CORS
	server := &http.Server{
		Addr:         ":" + port,
		Handler:      corsHandler.Handler(r),
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Start server
	log.Printf("Starting SolarT. API server on :%s...", port)
	log.Printf("CORS enabled for: http://localhost:3000")
	if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Failed to start server: %v", err)
	}
}

// getEnv gets an environment variable or returns a default value
func getEnv(key, defaultValue string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return defaultValue
}
