package dto

import (
	"time"

	"github.com/google/uuid"
	"github.com/solart-v2/api/internal/domain"
)

// ----------------------------------------------------------------------------
// Request DTOs
// ----------------------------------------------------------------------------

// CreateOfferRequest matches the frontend wizard form data
type CreateOfferRequest struct {
	// Step 1: Location
	City         string   `json:"city" validate:"required,max=100"`
	District     string   `json:"district" validate:"required,max=100"`
	Neighborhood string   `json:"neighborhood,omitempty" validate:"max=100"`
	Address      string   `json:"address" validate:"required,min=5,max=500"`
	Latitude     *float64 `json:"latitude,omitempty"`
	Longitude    *float64 `json:"longitude,omitempty"`

	// Step 2: Property Details
	OfferType      string   `json:"offer_type" validate:"omitempty,oneof=residential commercial agricultural industrial"`
	HouseType      string   `json:"house_type" validate:"omitempty,oneof=apartment villa detached commercial_building factory farm"`
	RoofType       string   `json:"roof_type" validate:"omitempty,oneof=flat sloped metal tile concrete"`
	RoofArea       float64  `json:"roof_area" validate:"required,min=10,max=10000"`
	RoofSlope      float64  `json:"roof_slope" validate:"min=0,max=60"`
	RoofFacade     string   `json:"roof_facade" validate:"required,max=10"`
	ShadowElements []string `json:"shadow_elements,omitempty"`

	// Step 3: Energy Profile
	SubscriptionType      string  `json:"subscription_type" validate:"omitempty,oneof=low_voltage medium_voltage high_voltage"`
	LastInvoice           float64 `json:"last_invoice" validate:"min=0"`
	LastConsumptionAmount float64 `json:"last_consumption_amount" validate:"min=0"`
	PolicyPower           float64 `json:"policy_power" validate:"min=0"`
	GridAvailability      bool    `json:"grid_availability"`

	// Step 4: Contact
	Name    string `json:"name" validate:"required,min=2,max=100"`
	Surname string `json:"surname" validate:"required,min=2,max=100"`
	Email   string `json:"email" validate:"required,email,max=255"`
	Phone   string `json:"phone" validate:"required,min=10,max=20"`
	Notes   string `json:"notes,omitempty" validate:"max=2000"`
}

// UpdateOfferStatusRequest for updating offer status
type UpdateOfferStatusRequest struct {
	Status string `json:"status" validate:"required,oneof=pending active accepted completed cancelled expired"`
}

// ListOffersRequest for filtering offers
type ListOffersRequest struct {
	Page        int     `json:"page" form:"page"`
	PageSize    int     `json:"page_size" form:"page_size"`
	Status      string  `json:"status,omitempty" form:"status"`
	City        string  `json:"city,omitempty" form:"city"`
	District    string  `json:"district,omitempty" form:"district"`
	OfferType   string  `json:"offer_type,omitempty" form:"offer_type"`
	MinRoofArea float64 `json:"min_roof_area,omitempty" form:"min_roof_area"`
	MaxRoofArea float64 `json:"max_roof_area,omitempty" form:"max_roof_area"`
	SortBy      string  `json:"sort_by,omitempty" form:"sort_by"`
	SortDir     string  `json:"sort_dir,omitempty" form:"sort_dir"`
}

// ----------------------------------------------------------------------------
// Response DTOs
// ----------------------------------------------------------------------------

// OfferResponse represents an offer in API responses
type OfferResponse struct {
	ID        uuid.UUID `json:"id"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	// Status
	Status   string `json:"status"`
	BidCount int    `json:"bid_count"`

	// Location
	City         string   `json:"city"`
	District     string   `json:"district"`
	Neighborhood *string  `json:"neighborhood,omitempty"`
	Address      string   `json:"address"`
	Latitude     *float64 `json:"latitude,omitempty"`
	Longitude    *float64 `json:"longitude,omitempty"`

	// Property
	OfferType      string  `json:"offer_type"`
	HouseType      string  `json:"house_type"`
	RoofType       string  `json:"roof_type"`
	RoofArea       float64 `json:"roof_area"`
	RoofSlope      float64 `json:"roof_slope"`
	RoofFacade     string  `json:"roof_facade"`
	ShadowElements string  `json:"shadow_elements,omitempty"`

	// Energy
	SubscriptionType      string  `json:"subscription_type"`
	LastInvoice           float64 `json:"last_invoice"`
	LastConsumptionAmount float64 `json:"last_consumption_amount"`
	PolicyPower           float64 `json:"policy_power"`
	GridAvailability      bool    `json:"grid_availability"`

	// Contact
	Name    string  `json:"name"`
	Surname string  `json:"surname"`
	Email   string  `json:"email"`
	Phone   string  `json:"phone"`
	Notes   *string `json:"notes,omitempty"`

	// Calculated
	EstimatedSystemSize *float64 `json:"estimated_system_size,omitempty"`
	EstimatedProduction *float64 `json:"estimated_production,omitempty"`

	// Owner (if logged in)
	UserID *uuid.UUID `json:"user_id,omitempty"`
}

// OfferFromDomain converts a domain.Offer to OfferResponse
func OfferFromDomain(offer *domain.Offer) OfferResponse {
	return OfferResponse{
		ID:                    offer.ID,
		CreatedAt:             offer.CreatedAt,
		UpdatedAt:             offer.UpdatedAt,
		Status:                string(offer.Status),
		BidCount:              offer.BidCount,
		City:                  offer.City,
		District:              offer.District,
		Neighborhood:          offer.Neighborhood,
		Address:               offer.Address,
		Latitude:              offer.Latitude,
		Longitude:             offer.Longitude,
		OfferType:             string(offer.OfferType),
		HouseType:             string(offer.HouseType),
		RoofType:              string(offer.RoofType),
		RoofArea:              offer.RoofArea,
		RoofSlope:             offer.RoofSlope,
		RoofFacade:            offer.RoofFacade,
		ShadowElements:        offer.ShadowElements,
		SubscriptionType:      string(offer.SubscriptionType),
		LastInvoice:           offer.LastInvoice,
		LastConsumptionAmount: offer.LastConsumptionAmount,
		PolicyPower:           offer.PolicyPower,
		GridAvailability:      offer.GridAvailability,
		Name:                  offer.Name,
		Surname:               offer.Surname,
		Email:                 offer.Email,
		Phone:                 offer.Phone,
		Notes:                 offer.Notes,
		EstimatedSystemSize:   offer.EstimatedSystemSize,
		EstimatedProduction:   offer.EstimatedProduction,
		UserID:                offer.UserID,
	}
}

// OfferListFromDomain converts a slice of offers
func OfferListFromDomain(offers []domain.Offer) []OfferResponse {
	result := make([]OfferResponse, len(offers))
	for i, offer := range offers {
		result[i] = OfferFromDomain(&offer)
	}
	return result
}

// CreateOfferResponse returned after successful creation
type CreateOfferResponse struct {
	Message string        `json:"message"`
	Offer   OfferResponse `json:"offer"`
}
