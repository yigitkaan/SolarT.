package domain

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// ----------------------------------------------------------------------------
// Enums
// ----------------------------------------------------------------------------

type OfferType string

const (
	OfferTypeResidential  OfferType = "residential"
	OfferTypeCommercial   OfferType = "commercial"
	OfferTypeAgricultural OfferType = "agricultural"
	OfferTypeIndustrial   OfferType = "industrial"
)

type HouseType string

const (
	HouseTypeApartment          HouseType = "apartment"
	HouseTypeVilla              HouseType = "villa"
	HouseTypeDetached           HouseType = "detached"
	HouseTypeCommercialBuilding HouseType = "commercial_building"
	HouseTypeFactory            HouseType = "factory"
	HouseTypeFarm               HouseType = "farm"
)

type RoofType string

const (
	RoofTypeFlat     RoofType = "flat"
	RoofTypeSloped   RoofType = "sloped"
	RoofTypeMetal    RoofType = "metal"
	RoofTypeTile     RoofType = "tile"
	RoofTypeConcrete RoofType = "concrete"
)

type SubscriptionType string

const (
	SubscriptionTypeLowVoltage    SubscriptionType = "low_voltage"
	SubscriptionTypeMediumVoltage SubscriptionType = "medium_voltage"
	SubscriptionTypeHighVoltage   SubscriptionType = "high_voltage"
)

type OfferStatus string

const (
	OfferStatusPending   OfferStatus = "pending"   // Waiting for contractor bids
	OfferStatusActive    OfferStatus = "active"    // Has received bids
	OfferStatusAccepted  OfferStatus = "accepted"  // Customer accepted a bid
	OfferStatusCompleted OfferStatus = "completed" // Installation complete
	OfferStatusCancelled OfferStatus = "cancelled" // Cancelled by customer
	OfferStatusExpired   OfferStatus = "expired"   // No activity, auto-expired
)

// ----------------------------------------------------------------------------
// Offer Entity (matches frontend wizard fields)
// ----------------------------------------------------------------------------

type Offer struct {
	ID        uuid.UUID      `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	CreatedAt time.Time      `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt time.Time      `gorm:"autoUpdateTime" json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Owner (nullable for guest submissions)
	UserID *uuid.UUID `gorm:"type:uuid;index" json:"user_id,omitempty"`
	User   *User      `gorm:"foreignKey:UserID" json:"user,omitempty"`

	// Status
	Status OfferStatus `gorm:"type:varchar(20);default:'pending';index" json:"status"`

	// Step 1: Location
	City         string   `gorm:"size:100;not null" json:"city" validate:"required"`
	District     string   `gorm:"size:100;not null" json:"district" validate:"required"`
	Neighborhood *string  `gorm:"size:100" json:"neighborhood,omitempty"`
	Address      string   `gorm:"size:500;not null" json:"address" validate:"required"`
	Latitude     *float64 `gorm:"type:decimal(10,8)" json:"latitude,omitempty"`
	Longitude    *float64 `gorm:"type:decimal(11,8)" json:"longitude,omitempty"`

	// Step 2: Property Details
	OfferType      OfferType `gorm:"type:varchar(20);default:'residential'" json:"offer_type"`
	HouseType      HouseType `gorm:"type:varchar(30);default:'detached'" json:"house_type"`
	RoofType       RoofType  `gorm:"type:varchar(20);default:'sloped'" json:"roof_type"`
	RoofArea       float64   `gorm:"type:decimal(10,2);not null" json:"roof_area" validate:"required,min=10"`
	RoofSlope      float64   `gorm:"type:decimal(5,2);default:15" json:"roof_slope"`
	RoofFacade     string    `gorm:"size:10;not null" json:"roof_facade" validate:"required"`
	ShadowElements string    `gorm:"type:text" json:"shadow_elements,omitempty"` // JSON array stored as string

	// Step 3: Energy Profile
	SubscriptionType      SubscriptionType `gorm:"type:varchar(20);default:'low_voltage'" json:"subscription_type"`
	LastInvoice           float64          `gorm:"type:decimal(12,2);default:0" json:"last_invoice"`
	LastConsumptionAmount float64          `gorm:"type:decimal(12,2);default:0" json:"last_consumption_amount"`
	PolicyPower           float64          `gorm:"type:decimal(10,2);default:0" json:"policy_power"`
	GridAvailability      bool             `gorm:"default:true" json:"grid_availability"`

	// Step 4: Contact Information
	Name    string  `gorm:"size:100;not null" json:"name" validate:"required"`
	Surname string  `gorm:"size:100;not null" json:"surname" validate:"required"`
	Email   string  `gorm:"size:255;not null;index" json:"email" validate:"required,email"`
	Phone   string  `gorm:"size:20;not null" json:"phone" validate:"required"`
	Notes   *string `gorm:"type:text" json:"notes,omitempty"`

	// Calculated Fields (populated after analysis)
	EstimatedSystemSize *float64 `gorm:"type:decimal(10,2)" json:"estimated_system_size,omitempty"` // kW
	EstimatedProduction *float64 `gorm:"type:decimal(12,2)" json:"estimated_production,omitempty"`  // kWh/year
	BidCount            int      `gorm:"default:0" json:"bid_count"`
}

// TableName specifies the table name for GORM
func (Offer) TableName() string {
	return "offers"
}

// FullName returns the offer contact's full name
func (o *Offer) FullName() string {
	return o.Name + " " + o.Surname
}

// IsPending checks if the offer is still pending
func (o *Offer) IsPending() bool {
	return o.Status == OfferStatusPending
}

// CanReceiveBids checks if the offer can still receive bids
func (o *Offer) CanReceiveBids() bool {
	return o.Status == OfferStatusPending || o.Status == OfferStatusActive
}

// ----------------------------------------------------------------------------
// Repository Interface
// ----------------------------------------------------------------------------

type OfferRepository interface {
	// Create persists a new offer to the database
	Create(offer *Offer) error

	// GetByID retrieves an offer by its UUID
	GetByID(id uuid.UUID) (*Offer, error)

	// GetByUserID retrieves all offers for a specific user
	GetByUserID(userID uuid.UUID, params ListOffersParams) ([]Offer, int64, error)

	// GetByEmail retrieves offers by email (for guest users)
	GetByEmail(email string) ([]Offer, error)

	// Update modifies an existing offer
	Update(offer *Offer) error

	// UpdateStatus updates only the offer's status
	UpdateStatus(id uuid.UUID, status OfferStatus) error

	// Delete soft-deletes an offer
	Delete(id uuid.UUID) error

	// List retrieves offers with pagination and filters
	List(params ListOffersParams) ([]Offer, int64, error)

	// IncrementBidCount increases the bid count by 1
	IncrementBidCount(id uuid.UUID) error

	// GetPendingOffersByLocation retrieves pending offers in a specific city/district
	GetPendingOffersByLocation(city, district string, limit int) ([]Offer, error)
}

// ListOffersParams contains parameters for listing offers
type ListOffersParams struct {
	Page        int          `json:"page"`
	PageSize    int          `json:"page_size"`
	Status      *OfferStatus `json:"status,omitempty"`
	City        string       `json:"city,omitempty"`
	District    string       `json:"district,omitempty"`
	OfferType   *OfferType   `json:"offer_type,omitempty"`
	MinRoofArea *float64     `json:"min_roof_area,omitempty"`
	MaxRoofArea *float64     `json:"max_roof_area,omitempty"`
	SortBy      string       `json:"sort_by,omitempty"`
	SortDir     string       `json:"sort_dir,omitempty"`
}

// DefaultListOffersParams returns default pagination parameters
func DefaultListOffersParams() ListOffersParams {
	return ListOffersParams{
		Page:     1,
		PageSize: 20,
		SortBy:   "created_at",
		SortDir:  "desc",
	}
}
