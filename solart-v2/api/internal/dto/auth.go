package dto

import (
	"time"

	"github.com/google/uuid"
	"github.com/solart-v2/api/internal/domain"
)

// ----------------------------------------------------------------------------
// Request DTOs
// ----------------------------------------------------------------------------

// RegisterRequest contains the data needed to register a new user
type RegisterRequest struct {
	Email           string `json:"email" validate:"required,email"`
	Username        string `json:"username" validate:"required,alphanum,min=3,max=50"`
	Password        string `json:"password" validate:"required,min=8,max=72"`
	ConfirmPassword string `json:"confirm_password" validate:"required,eqfield=Password"`
	FirstName       string `json:"first_name,omitempty" validate:"omitempty,max=100"`
	LastName        string `json:"last_name,omitempty" validate:"omitempty,max=100"`
	Phone           string `json:"phone,omitempty" validate:"omitempty,e164"`
	Role            string `json:"role,omitempty" validate:"omitempty,oneof=customer contractor consultant"`
}

// LoginRequest contains the data needed to log in
type LoginRequest struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required"`
}

// UpdateProfileRequest contains updatable user profile fields
type UpdateProfileRequest struct {
	FirstName   *string `json:"first_name,omitempty" validate:"omitempty,max=100"`
	LastName    *string `json:"last_name,omitempty" validate:"omitempty,max=100"`
	Phone       *string `json:"phone,omitempty" validate:"omitempty,e164"`
	CompanyName *string `json:"company_name,omitempty" validate:"omitempty,max=255"`
	City        *string `json:"city,omitempty" validate:"omitempty,max=100"`
	District    *string `json:"district,omitempty" validate:"omitempty,max=100"`
}

// ChangePasswordRequest contains fields for password change
type ChangePasswordRequest struct {
	CurrentPassword string `json:"current_password" validate:"required"`
	NewPassword     string `json:"new_password" validate:"required,min=8,max=72"`
	ConfirmPassword string `json:"confirm_password" validate:"required,eqfield=NewPassword"`
}

// ----------------------------------------------------------------------------
// Response DTOs
// ----------------------------------------------------------------------------

// AuthResponse is returned after successful login/register
type AuthResponse struct {
	Token     string       `json:"token"`
	ExpiresAt time.Time    `json:"expires_at"`
	User      UserResponse `json:"user"`
}

// UserResponse represents a user in API responses (no sensitive data)
type UserResponse struct {
	ID          uuid.UUID   `json:"id"`
	Email       string      `json:"email"`
	Username    string      `json:"username"`
	FirstName   string      `json:"first_name,omitempty"`
	LastName    string      `json:"last_name,omitempty"`
	FullName    string      `json:"full_name"`
	Phone       string      `json:"phone,omitempty"`
	AvatarURL   *string     `json:"avatar_url,omitempty"`
	CompanyName *string     `json:"company_name,omitempty"`
	Role        domain.Role `json:"role"`
	IsVerified  bool        `json:"is_verified"`
	City        *string     `json:"city,omitempty"`
	District    *string     `json:"district,omitempty"`
	CreatedAt   time.Time   `json:"created_at"`
	LastLoginAt *time.Time  `json:"last_login_at,omitempty"`
}

// UserFromDomain converts a domain.User to UserResponse
func UserFromDomain(user *domain.User) UserResponse {
	return UserResponse{
		ID:          user.ID,
		Email:       user.Email,
		Username:    user.Username,
		FirstName:   user.FirstName,
		LastName:    user.LastName,
		FullName:    user.FullName(),
		Phone:       user.Phone,
		AvatarURL:   user.AvatarURL,
		CompanyName: user.CompanyName,
		Role:        user.Role,
		IsVerified:  user.IsVerified,
		City:        user.City,
		District:    user.District,
		CreatedAt:   user.CreatedAt,
		LastLoginAt: user.LastLoginAt,
	}
}

// ErrorResponse represents an API error response
type ErrorResponse struct {
	Error   string            `json:"error"`
	Code    string            `json:"code,omitempty"`
	Details map[string]string `json:"details,omitempty"` // Field-level validation errors
}

// MessageResponse represents a simple message response
type MessageResponse struct {
	Message string `json:"message"`
}

// PaginatedResponse wraps a list with pagination metadata
type PaginatedResponse[T any] struct {
	Data       []T   `json:"data"`
	Page       int   `json:"page"`
	PageSize   int   `json:"page_size"`
	TotalItems int64 `json:"total_items"`
	TotalPages int   `json:"total_pages"`
}

// NewPaginatedResponse creates a paginated response
func NewPaginatedResponse[T any](data []T, page, pageSize int, totalItems int64) PaginatedResponse[T] {
	totalPages := int(totalItems) / pageSize
	if int(totalItems)%pageSize > 0 {
		totalPages++
	}
	return PaginatedResponse[T]{
		Data:       data,
		Page:       page,
		PageSize:   pageSize,
		TotalItems: totalItems,
		TotalPages: totalPages,
	}
}
