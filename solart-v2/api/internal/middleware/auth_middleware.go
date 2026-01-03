package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/solart-v2/api/internal/domain"
	"github.com/solart-v2/api/internal/dto"
	"github.com/solart-v2/api/pkg/auth"
)

// AuthMiddleware creates a middleware that validates JWT tokens
func AuthMiddleware(jwtManager *auth.JWTManager) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, dto.ErrorResponse{
				Error: "Authorization header is required",
				Code:  "MISSING_AUTH_HEADER",
			})
			return
		}

		// Extract Bearer token
		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, dto.ErrorResponse{
				Error: "Invalid authorization header format. Use: Bearer <token>",
				Code:  "INVALID_AUTH_FORMAT",
			})
			return
		}

		tokenString := parts[1]

		// Validate token
		claims, err := jwtManager.Validate(tokenString)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, dto.ErrorResponse{
				Error: "Invalid or expired token",
				Code:  "INVALID_TOKEN",
			})
			return
		}

		// Set user info in context for downstream handlers
		c.Set("userID", claims.UserID)
		c.Set("userRole", claims.Role)

		c.Next()
	}
}

// RoleMiddleware creates a middleware that checks if the user has one of the allowed roles
func RoleMiddleware(allowedRoles ...domain.Role) gin.HandlerFunc {
	return func(c *gin.Context) {
		roleValue, exists := c.Get("userRole")
		if !exists {
			c.AbortWithStatusJSON(http.StatusUnauthorized, dto.ErrorResponse{
				Error: "Unauthorized",
				Code:  "UNAUTHORIZED",
			})
			return
		}

		userRole := roleValue.(domain.Role)

		// Check if user's role is in allowed roles
		allowed := false
		for _, role := range allowedRoles {
			if userRole == role {
				allowed = true
				break
			}
		}

		if !allowed {
			c.AbortWithStatusJSON(http.StatusForbidden, dto.ErrorResponse{
				Error: "You do not have permission to access this resource",
				Code:  "FORBIDDEN",
			})
			return
		}

		c.Next()
	}
}

// AdminOnly is a convenience middleware that only allows admin users
func AdminOnly() gin.HandlerFunc {
	return RoleMiddleware(domain.RoleAdmin)
}

// ContractorOnly is a convenience middleware that only allows contractors
func ContractorOnly() gin.HandlerFunc {
	return RoleMiddleware(domain.RoleContractor)
}

// CustomerOnly is a convenience middleware that only allows customers
func CustomerOnly() gin.HandlerFunc {
	return RoleMiddleware(domain.RoleCustomer)
}

// ContractorOrAdmin allows either contractors or admins
func ContractorOrAdmin() gin.HandlerFunc {
	return RoleMiddleware(domain.RoleContractor, domain.RoleAdmin)
}
