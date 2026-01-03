package service

import (
	"encoding/json"
	"strings"

	"github.com/go-playground/validator/v10"
	"github.com/google/uuid"
	"github.com/solart-v2/api/internal/domain"
	"github.com/solart-v2/api/internal/dto"
)

// OfferService handles offer business logic
type OfferService interface {
	CreateOffer(req dto.CreateOfferRequest, userID *uuid.UUID) (*domain.Offer, error)
	GetOfferByID(offerID uuid.UUID, requestingUserID *uuid.UUID) (*domain.Offer, error)
	GetUserOffers(userID uuid.UUID, params domain.ListOffersParams) ([]domain.Offer, int64, error)
	GetOffersByEmail(email string) ([]domain.Offer, error)
	UpdateOfferStatus(offerID uuid.UUID, status domain.OfferStatus, requestingUserID *uuid.UUID) error
	ListPendingOffers(city, district string, limit int) ([]domain.Offer, error)
	ListOffers(params domain.ListOffersParams) ([]domain.Offer, int64, error)
	CancelOffer(offerID uuid.UUID, requestingUserID *uuid.UUID) error
}

// offerService implements OfferService
type offerService struct {
	offerRepo domain.OfferRepository
	validate  *validator.Validate
}

// NewOfferService creates a new instance of OfferService
func NewOfferService(offerRepo domain.OfferRepository) OfferService {
	return &offerService{
		offerRepo: offerRepo,
		validate:  validator.New(),
	}
}

// CreateOffer creates a new offer from the wizard data
func (s *offerService) CreateOffer(req dto.CreateOfferRequest, userID *uuid.UUID) (*domain.Offer, error) {
	// Validate request
	if err := s.validate.Struct(req); err != nil {
		return nil, &domain.DomainError{Err: domain.ErrValidation, Message: err.Error()}
	}

	// Convert shadow elements array to JSON string
	shadowElementsJSON := ""
	if len(req.ShadowElements) > 0 {
		jsonBytes, _ := json.Marshal(req.ShadowElements)
		shadowElementsJSON = string(jsonBytes)
	}

	// Set defaults for optional enums
	offerType := domain.OfferTypeResidential
	if req.OfferType != "" {
		offerType = domain.OfferType(req.OfferType)
	}

	houseType := domain.HouseTypeDetached
	if req.HouseType != "" {
		houseType = domain.HouseType(req.HouseType)
	}

	roofType := domain.RoofTypeSloped
	if req.RoofType != "" {
		roofType = domain.RoofType(req.RoofType)
	}

	subscriptionType := domain.SubscriptionTypeLowVoltage
	if req.SubscriptionType != "" {
		subscriptionType = domain.SubscriptionType(req.SubscriptionType)
	}

	// Create offer entity
	offer := &domain.Offer{
		ID:     uuid.New(),
		UserID: userID,
		Status: domain.OfferStatusPending,

		// Location
		City:      req.City,
		District:  req.District,
		Address:   req.Address,
		Latitude:  req.Latitude,
		Longitude: req.Longitude,

		// Property
		OfferType:      offerType,
		HouseType:      houseType,
		RoofType:       roofType,
		RoofArea:       req.RoofArea,
		RoofSlope:      req.RoofSlope,
		RoofFacade:     req.RoofFacade,
		ShadowElements: shadowElementsJSON,

		// Energy
		SubscriptionType:      subscriptionType,
		LastInvoice:           req.LastInvoice,
		LastConsumptionAmount: req.LastConsumptionAmount,
		PolicyPower:           req.PolicyPower,
		GridAvailability:      req.GridAvailability,

		// Contact
		Name:    req.Name,
		Surname: req.Surname,
		Email:   strings.ToLower(req.Email),
		Phone:   req.Phone,
	}

	// Set optional fields
	if req.Neighborhood != "" {
		offer.Neighborhood = &req.Neighborhood
	}
	if req.Notes != "" {
		offer.Notes = &req.Notes
	}

	// Calculate estimated system size (basic calculation)
	// In a real system, this would be more sophisticated
	estimatedSize := calculateEstimatedSystemSize(req.RoofArea, req.LastConsumptionAmount)
	offer.EstimatedSystemSize = &estimatedSize

	// Estimate annual production (basic: 1500 kWh/kW for Turkey average)
	estimatedProduction := estimatedSize * 1500
	offer.EstimatedProduction = &estimatedProduction

	// Persist to database
	if err := s.offerRepo.Create(offer); err != nil {
		return nil, err
	}

	return offer, nil
}

// GetOfferByID retrieves an offer by ID with access control
func (s *offerService) GetOfferByID(offerID uuid.UUID, requestingUserID *uuid.UUID) (*domain.Offer, error) {
	offer, err := s.offerRepo.GetByID(offerID)
	if err != nil {
		return nil, err
	}

	// Access control: owner or admin can view
	// For now, we allow anyone to view (contractors need this)
	// TODO: Add proper RBAC

	return offer, nil
}

// GetUserOffers retrieves all offers for a specific user
func (s *offerService) GetUserOffers(userID uuid.UUID, params domain.ListOffersParams) ([]domain.Offer, int64, error) {
	return s.offerRepo.GetByUserID(userID, params)
}

// GetOffersByEmail retrieves offers by email (for guest users)
func (s *offerService) GetOffersByEmail(email string) ([]domain.Offer, error) {
	return s.offerRepo.GetByEmail(email)
}

// UpdateOfferStatus updates the status of an offer
func (s *offerService) UpdateOfferStatus(offerID uuid.UUID, status domain.OfferStatus, requestingUserID *uuid.UUID) error {
	// Get current offer
	offer, err := s.offerRepo.GetByID(offerID)
	if err != nil {
		return err
	}

	// Access control: only owner can update status
	if requestingUserID != nil && offer.UserID != nil && *offer.UserID != *requestingUserID {
		return domain.ErrForbidden
	}

	// Validate status transition
	if !isValidStatusTransition(offer.Status, status) {
		return domain.NewValidationError("status", "invalid status transition")
	}

	return s.offerRepo.UpdateStatus(offerID, status)
}

// ListPendingOffers retrieves pending offers for contractors
func (s *offerService) ListPendingOffers(city, district string, limit int) ([]domain.Offer, error) {
	return s.offerRepo.GetPendingOffersByLocation(city, district, limit)
}

// ListOffers retrieves offers with filters (admin/contractor)
func (s *offerService) ListOffers(params domain.ListOffersParams) ([]domain.Offer, int64, error) {
	return s.offerRepo.List(params)
}

// CancelOffer cancels an offer
func (s *offerService) CancelOffer(offerID uuid.UUID, requestingUserID *uuid.UUID) error {
	offer, err := s.offerRepo.GetByID(offerID)
	if err != nil {
		return err
	}

	// Access control
	if requestingUserID != nil && offer.UserID != nil && *offer.UserID != *requestingUserID {
		return domain.ErrForbidden
	}

	// Can only cancel pending/active offers
	if offer.Status != domain.OfferStatusPending && offer.Status != domain.OfferStatusActive {
		return domain.NewValidationError("status", "can only cancel pending or active offers")
	}

	return s.offerRepo.UpdateStatus(offerID, domain.OfferStatusCancelled)
}

// ----------------------------------------------------------------------------
// Helper Functions
// ----------------------------------------------------------------------------

// calculateEstimatedSystemSize estimates the solar system size in kW
func calculateEstimatedSystemSize(roofArea, monthlyConsumption float64) float64 {
	// Basic estimate:
	// - ~7 m² per kW of solar panels
	// - Monthly consumption in kWh ÷ 130 (average Turkey sun hours) ≈ kW needed

	maxByRoof := roofArea / 7.0 // Max size based on roof area

	neededByConsumption := 0.0
	if monthlyConsumption > 0 {
		neededByConsumption = monthlyConsumption / 130.0 // Based on consumption
	}

	// Take the smaller of the two (can't exceed roof capacity)
	if neededByConsumption > 0 && neededByConsumption < maxByRoof {
		return neededByConsumption
	}
	return maxByRoof
}

// isValidStatusTransition checks if a status transition is allowed
func isValidStatusTransition(from, to domain.OfferStatus) bool {
	transitions := map[domain.OfferStatus][]domain.OfferStatus{
		domain.OfferStatusPending: {
			domain.OfferStatusActive,
			domain.OfferStatusCancelled,
			domain.OfferStatusExpired,
		},
		domain.OfferStatusActive: {
			domain.OfferStatusAccepted,
			domain.OfferStatusCancelled,
			domain.OfferStatusExpired,
		},
		domain.OfferStatusAccepted: {
			domain.OfferStatusCompleted,
			domain.OfferStatusCancelled,
		},
	}

	allowed, exists := transitions[from]
	if !exists {
		return false
	}

	for _, s := range allowed {
		if s == to {
			return true
		}
	}
	return false
}
