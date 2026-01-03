package service

import (
	"errors"
	"time"

	"github.com/go-playground/validator/v10"
	"github.com/google/uuid"
	"github.com/solart-v2/api/internal/domain"
	"github.com/solart-v2/api/internal/dto"
	"github.com/solart-v2/api/pkg/auth"
	"golang.org/x/crypto/bcrypt"
)

// AuthService handles authentication business logic
type AuthService interface {
	Register(req dto.RegisterRequest) (*dto.AuthResponse, error)
	Login(req dto.LoginRequest) (*dto.AuthResponse, error)
	GetCurrentUser(userID uuid.UUID) (*dto.UserResponse, error)
	UpdateProfile(userID uuid.UUID, req dto.UpdateProfileRequest) (*dto.UserResponse, error)
	ChangePassword(userID uuid.UUID, req dto.ChangePasswordRequest) error
	RefreshToken(userID uuid.UUID) (*dto.AuthResponse, error)
}

// authService implements AuthService
type authService struct {
	userRepo   domain.UserRepository
	jwtManager *auth.JWTManager
	validate   *validator.Validate
}

// NewAuthService creates a new instance of AuthService
func NewAuthService(userRepo domain.UserRepository, jwtManager *auth.JWTManager) AuthService {
	return &authService{
		userRepo:   userRepo,
		jwtManager: jwtManager,
		validate:   validator.New(),
	}
}

// Register creates a new user account
func (s *authService) Register(req dto.RegisterRequest) (*dto.AuthResponse, error) {
	// Validate request
	if err := s.validate.Struct(req); err != nil {
		return nil, &domain.DomainError{Err: domain.ErrValidation, Message: err.Error()}
	}

	// Check password confirmation
	if req.Password != req.ConfirmPassword {
		return nil, domain.NewValidationError("confirm_password", "passwords do not match")
	}

	// Check if email already exists
	exists, err := s.userRepo.ExistsByEmail(req.Email)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, domain.ErrEmailTaken
	}

	// Check if username already exists
	exists, err = s.userRepo.ExistsByUsername(req.Username)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, domain.ErrUsernameTaken
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, domain.ErrInternal
	}

	// Determine role (default to customer)
	role := domain.RoleCustomer
	if req.Role != "" {
		role = domain.Role(req.Role)
	}

	// Create user
	user := &domain.User{
		ID:        uuid.New(),
		Email:     req.Email,
		Username:  req.Username,
		Password:  string(hashedPassword),
		FirstName: req.FirstName,
		LastName:  req.LastName,
		Phone:     req.Phone,
		Role:      role,
		IsActive:  true,
	}

	if err := s.userRepo.Create(user); err != nil {
		return nil, err
	}

	// Generate JWT token
	token, expiresAt, err := s.jwtManager.Generate(user.ID, user.Role)
	if err != nil {
		return nil, domain.ErrInternal
	}

	// Update last login
	now := time.Now()
	user.LastLoginAt = &now
	_ = s.userRepo.UpdateLastLogin(user.ID, now)

	userResponse := dto.UserFromDomain(user)
	return &dto.AuthResponse{
		Token:     token,
		ExpiresAt: expiresAt,
		User:      userResponse,
	}, nil
}

// Login authenticates a user and returns a JWT token
func (s *authService) Login(req dto.LoginRequest) (*dto.AuthResponse, error) {
	// Validate request
	if err := s.validate.Struct(req); err != nil {
		return nil, &domain.DomainError{Err: domain.ErrValidation, Message: err.Error()}
	}

	// Find user by email
	user, err := s.userRepo.GetByEmail(req.Email)
	if err != nil {
		if errors.Is(err, domain.ErrNotFound) {
			return nil, domain.ErrInvalidCredentials
		}
		return nil, err
	}

	// Check if user is active
	if !user.IsActive {
		return nil, domain.ErrUserNotActive
	}

	// Verify password
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		return nil, domain.ErrInvalidCredentials
	}

	// Generate JWT token
	token, expiresAt, err := s.jwtManager.Generate(user.ID, user.Role)
	if err != nil {
		return nil, domain.ErrInternal
	}

	// Update last login
	now := time.Now()
	_ = s.userRepo.UpdateLastLogin(user.ID, now)
	user.LastLoginAt = &now

	userResponse := dto.UserFromDomain(user)
	return &dto.AuthResponse{
		Token:     token,
		ExpiresAt: expiresAt,
		User:      userResponse,
	}, nil
}

// GetCurrentUser retrieves the current authenticated user
func (s *authService) GetCurrentUser(userID uuid.UUID) (*dto.UserResponse, error) {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return nil, err
	}

	response := dto.UserFromDomain(user)
	return &response, nil
}

// UpdateProfile updates the user's profile information
func (s *authService) UpdateProfile(userID uuid.UUID, req dto.UpdateProfileRequest) (*dto.UserResponse, error) {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return nil, err
	}

	// Update fields if provided
	if req.FirstName != nil {
		user.FirstName = *req.FirstName
	}
	if req.LastName != nil {
		user.LastName = *req.LastName
	}
	if req.Phone != nil {
		user.Phone = *req.Phone
	}
	if req.CompanyName != nil {
		user.CompanyName = req.CompanyName
	}
	if req.City != nil {
		user.City = req.City
	}
	if req.District != nil {
		user.District = req.District
	}

	if err := s.userRepo.Update(user); err != nil {
		return nil, err
	}

	response := dto.UserFromDomain(user)
	return &response, nil
}

// ChangePassword changes the user's password
func (s *authService) ChangePassword(userID uuid.UUID, req dto.ChangePasswordRequest) error {
	// Validate request
	if err := s.validate.Struct(req); err != nil {
		return &domain.DomainError{Err: domain.ErrValidation, Message: err.Error()}
	}

	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return err
	}

	// Verify current password
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.CurrentPassword)); err != nil {
		return domain.NewValidationError("current_password", "current password is incorrect")
	}

	// Hash new password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		return domain.ErrInternal
	}

	user.Password = string(hashedPassword)
	return s.userRepo.Update(user)
}

// RefreshToken generates a new JWT token for an authenticated user
func (s *authService) RefreshToken(userID uuid.UUID) (*dto.AuthResponse, error) {
	user, err := s.userRepo.GetByID(userID)
	if err != nil {
		return nil, err
	}

	if !user.IsActive {
		return nil, domain.ErrUserNotActive
	}

	token, expiresAt, err := s.jwtManager.Generate(user.ID, user.Role)
	if err != nil {
		return nil, domain.ErrInternal
	}

	userResponse := dto.UserFromDomain(user)
	return &dto.AuthResponse{
		Token:     token,
		ExpiresAt: expiresAt,
		User:      userResponse,
	}, nil
}
