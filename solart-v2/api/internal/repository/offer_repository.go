package repository

import (
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/solart-v2/api/internal/domain"
	"gorm.io/gorm"
)

// offerRepository implements domain.OfferRepository using GORM
type offerRepository struct {
	db *gorm.DB
}

// NewOfferRepository creates a new instance of offerRepository
func NewOfferRepository(db *gorm.DB) domain.OfferRepository {
	return &offerRepository{db: db}
}

// Create persists a new offer to the database
func (r *offerRepository) Create(offer *domain.Offer) error {
	if offer.ID == uuid.Nil {
		offer.ID = uuid.New()
	}

	result := r.db.Create(offer)
	if result.Error != nil {
		return result.Error
	}
	return nil
}

// GetByID retrieves an offer by its UUID
func (r *offerRepository) GetByID(id uuid.UUID) (*domain.Offer, error) {
	var offer domain.Offer
	result := r.db.Where("id = ?", id).First(&offer)
	if result.Error != nil {
		if errors.Is(result.Error, gorm.ErrRecordNotFound) {
			return nil, domain.ErrNotFound
		}
		return nil, result.Error
	}
	return &offer, nil
}

// GetByUserID retrieves all offers for a specific user
func (r *offerRepository) GetByUserID(userID uuid.UUID, params domain.ListOffersParams) ([]domain.Offer, int64, error) {
	var offers []domain.Offer
	var total int64

	query := r.db.Model(&domain.Offer{}).Where("user_id = ?", userID)

	// Apply filters
	query = applyOfferFilters(query, params)

	// Count total
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// Apply sorting and pagination
	query = applyOfferSortingAndPagination(query, params)

	if err := query.Find(&offers).Error; err != nil {
		return nil, 0, err
	}

	return offers, total, nil
}

// GetByEmail retrieves offers by email (for guest users)
func (r *offerRepository) GetByEmail(email string) ([]domain.Offer, error) {
	var offers []domain.Offer
	result := r.db.Where("email = ?", strings.ToLower(email)).
		Order("created_at DESC").
		Find(&offers)
	if result.Error != nil {
		return nil, result.Error
	}
	return offers, nil
}

// Update modifies an existing offer
func (r *offerRepository) Update(offer *domain.Offer) error {
	result := r.db.Save(offer)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return domain.ErrNotFound
	}
	return nil
}

// UpdateStatus updates only the offer's status
func (r *offerRepository) UpdateStatus(id uuid.UUID, status domain.OfferStatus) error {
	result := r.db.Model(&domain.Offer{}).
		Where("id = ?", id).
		Update("status", status)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return domain.ErrNotFound
	}
	return nil
}

// Delete soft-deletes an offer
func (r *offerRepository) Delete(id uuid.UUID) error {
	result := r.db.Delete(&domain.Offer{}, "id = ?", id)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return domain.ErrNotFound
	}
	return nil
}

// List retrieves offers with pagination and filters
func (r *offerRepository) List(params domain.ListOffersParams) ([]domain.Offer, int64, error) {
	var offers []domain.Offer
	var total int64

	query := r.db.Model(&domain.Offer{})

	// Apply filters
	query = applyOfferFilters(query, params)

	// Count total
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// Apply sorting and pagination
	query = applyOfferSortingAndPagination(query, params)

	if err := query.Find(&offers).Error; err != nil {
		return nil, 0, err
	}

	return offers, total, nil
}

// IncrementBidCount increases the bid count by 1
func (r *offerRepository) IncrementBidCount(id uuid.UUID) error {
	result := r.db.Model(&domain.Offer{}).
		Where("id = ?", id).
		Update("bid_count", gorm.Expr("bid_count + 1"))
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return domain.ErrNotFound
	}
	return nil
}

// GetPendingOffersByLocation retrieves pending offers in a specific city/district
func (r *offerRepository) GetPendingOffersByLocation(city, district string, limit int) ([]domain.Offer, error) {
	var offers []domain.Offer
	query := r.db.Where("status IN ?", []domain.OfferStatus{
		domain.OfferStatusPending,
		domain.OfferStatusActive,
	})

	if city != "" {
		query = query.Where("city = ?", city)
	}
	if district != "" {
		query = query.Where("district = ?", district)
	}

	if limit > 0 {
		query = query.Limit(limit)
	}

	result := query.Order("created_at DESC").Find(&offers)
	if result.Error != nil {
		return nil, result.Error
	}
	return offers, nil
}

// ----------------------------------------------------------------------------
// Helper Functions
// ----------------------------------------------------------------------------

func applyOfferFilters(query *gorm.DB, params domain.ListOffersParams) *gorm.DB {
	if params.Status != nil {
		query = query.Where("status = ?", *params.Status)
	}
	if params.City != "" {
		query = query.Where("city = ?", params.City)
	}
	if params.District != "" {
		query = query.Where("district = ?", params.District)
	}
	if params.OfferType != nil {
		query = query.Where("offer_type = ?", *params.OfferType)
	}
	if params.MinRoofArea != nil {
		query = query.Where("roof_area >= ?", *params.MinRoofArea)
	}
	if params.MaxRoofArea != nil {
		query = query.Where("roof_area <= ?", *params.MaxRoofArea)
	}
	return query
}

func applyOfferSortingAndPagination(query *gorm.DB, params domain.ListOffersParams) *gorm.DB {
	// Sorting
	sortBy := params.SortBy
	if sortBy == "" {
		sortBy = "created_at"
	}
	sortDir := strings.ToUpper(params.SortDir)
	if sortDir != "ASC" && sortDir != "DESC" {
		sortDir = "DESC"
	}
	query = query.Order(sortBy + " " + sortDir)

	// Pagination
	offset := (params.Page - 1) * params.PageSize
	if offset < 0 {
		offset = 0
	}
	if params.PageSize <= 0 {
		params.PageSize = 20
	}
	query = query.Offset(offset).Limit(params.PageSize)

	return query
}
