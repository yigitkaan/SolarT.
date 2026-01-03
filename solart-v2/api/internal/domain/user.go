package domain

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Role represents the user's role in the system
type Role string

const (
	RoleCustomer   Role = "customer"
	RoleContractor Role = "contractor"
	RoleConsultant Role = "consultant"
	RoleAdmin      Role = "admin"
)

// User represents the core user entity in the domain layer.
// This struct is used for both database persistence (GORM) and API responses (JSON).
type User struct {
	ID        uuid.UUID      `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	CreatedAt time.Time      `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt time.Time      `gorm:"autoUpdateTime" json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Authentication fields
	Email    string `gorm:"uniqueIndex;not null;size:255" json:"email" validate:"required,email"`
	Username string `gorm:"uniqueIndex;not null;size:100" json:"username" validate:"required,alphanum,min=3,max=50"`
	Password string `gorm:"not null" json:"-"` // Never expose password in JSON

	// Profile fields
	FirstName   string  `gorm:"size:100" json:"first_name,omitempty"`
	LastName    string  `gorm:"size:100" json:"last_name,omitempty"`
	Phone       string  `gorm:"size:20" json:"phone,omitempty"`
	AvatarURL   *string `gorm:"size:500" json:"avatar_url,omitempty"`
	CompanyName *string `gorm:"size:255" json:"company_name,omitempty"`

	// Role and status
	Role       Role `gorm:"type:varchar(20);default:'customer'" json:"role"`
	IsVerified bool `gorm:"default:false" json:"is_verified"`
	IsActive   bool `gorm:"default:true" json:"is_active"`

	// Location (for contractors)
	City     *string `gorm:"size:100" json:"city,omitempty"`
	District *string `gorm:"size:100" json:"district,omitempty"`

	// Metadata
	LastLoginAt *time.Time `json:"last_login_at,omitempty"`
}

// TableName specifies the table name for GORM
func (User) TableName() string {
	return "users"
}

// FullName returns the user's full name
func (u *User) FullName() string {
	if u.FirstName == "" && u.LastName == "" {
		return u.Username
	}
	return u.FirstName + " " + u.LastName
}

// IsRole checks if the user has a specific role
func (u *User) IsRole(role Role) bool {
	return u.Role == role
}

// ----------------------------------------------------------------------------
// Repository Interface (Dependency Inversion Principle)
// ----------------------------------------------------------------------------

// UserRepository defines the contract for user data persistence.
// The implementation lives in internal/repository, not here.
// This ensures the domain layer has no dependencies on infrastructure.
type UserRepository interface {
	// Create persists a new user to the database
	Create(user *User) error

	// GetByID retrieves a user by their UUID
	GetByID(id uuid.UUID) (*User, error)

	// GetByEmail retrieves a user by their email address
	GetByEmail(email string) (*User, error)

	// GetByUsername retrieves a user by their username
	GetByUsername(username string) (*User, error)

	// Update modifies an existing user record
	Update(user *User) error

	// Delete soft-deletes a user (sets deleted_at)
	Delete(id uuid.UUID) error

	// List retrieves users with pagination and optional filters
	List(params ListUsersParams) ([]User, int64, error)

	// ExistsByEmail checks if a user with the given email exists
	ExistsByEmail(email string) (bool, error)

	// ExistsByUsername checks if a user with the given username exists
	ExistsByUsername(username string) (bool, error)

	// UpdateLastLogin updates the user's last login timestamp
	UpdateLastLogin(id uuid.UUID, loginTime time.Time) error
}

// ListUsersParams contains parameters for listing users with filters
type ListUsersParams struct {
	Page     int    `json:"page"`
	PageSize int    `json:"page_size"`
	Role     *Role  `json:"role,omitempty"`
	IsActive *bool  `json:"is_active,omitempty"`
	Search   string `json:"search,omitempty"` // Search by email/username/name
	SortBy   string `json:"sort_by,omitempty"`
	SortDir  string `json:"sort_dir,omitempty"` // "asc" or "desc"
}

// DefaultListParams returns default pagination parameters
func DefaultListParams() ListUsersParams {
	return ListUsersParams{
		Page:     1,
		PageSize: 20,
		SortBy:   "created_at",
		SortDir:  "desc",
	}
}
