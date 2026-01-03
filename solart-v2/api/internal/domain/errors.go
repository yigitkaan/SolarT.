package domain

import "errors"

// ----------------------------------------------------------------------------
// Domain Errors
// ----------------------------------------------------------------------------
// These are domain-specific errors that can be returned by repositories
// and services. They are mapped to HTTP status codes in the handler layer.

var (
	// ErrNotFound is returned when a requested entity does not exist
	ErrNotFound = errors.New("entity not found")

	// ErrDuplicate is returned when trying to create an entity that already exists
	ErrDuplicate = errors.New("entity already exists")

	// ErrInvalidCredentials is returned when login credentials are invalid
	ErrInvalidCredentials = errors.New("invalid email or password")

	// ErrInvalidToken is returned when a JWT token is invalid or expired
	ErrInvalidToken = errors.New("invalid or expired token")

	// ErrUnauthorized is returned when a user is not authorized to perform an action
	ErrUnauthorized = errors.New("unauthorized access")

	// ErrForbidden is returned when a user is authenticated but lacks permission
	ErrForbidden = errors.New("forbidden: insufficient permissions")

	// ErrValidation is returned when input validation fails
	ErrValidation = errors.New("validation failed")

	// ErrInternal is returned for unexpected internal errors
	ErrInternal = errors.New("internal server error")

	// ErrUserNotActive is returned when a user account is deactivated
	ErrUserNotActive = errors.New("user account is not active")

	// ErrUserNotVerified is returned when a user email is not verified
	ErrUserNotVerified = errors.New("user email is not verified")

	// ErrEmailTaken is returned when trying to register with an existing email
	ErrEmailTaken = errors.New("email address is already registered")

	// ErrUsernameTaken is returned when trying to register with an existing username
	ErrUsernameTaken = errors.New("username is already taken")
)

// DomainError wraps a domain error with additional context
type DomainError struct {
	Err     error
	Message string
	Field   string // Optional: specific field that caused the error
}

func (e *DomainError) Error() string {
	if e.Message != "" {
		return e.Message
	}
	return e.Err.Error()
}

func (e *DomainError) Unwrap() error {
	return e.Err
}

// NewValidationError creates a validation error for a specific field
func NewValidationError(field, message string) *DomainError {
	return &DomainError{
		Err:     ErrValidation,
		Field:   field,
		Message: message,
	}
}
