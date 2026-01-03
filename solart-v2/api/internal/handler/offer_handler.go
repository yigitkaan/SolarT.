package handler

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/solart-v2/api/internal/domain"
	"github.com/solart-v2/api/internal/dto"
	"github.com/solart-v2/api/internal/service"
)

// OfferHandler handles offer HTTP requests
type OfferHandler struct {
	offerService service.OfferService
}

// NewOfferHandler creates a new OfferHandler
func NewOfferHandler(offerService service.OfferService) *OfferHandler {
	return &OfferHandler{offerService: offerService}
}

// CreateOffer handles offer creation from the wizard
// POST /api/v1/offers
func (h *OfferHandler) CreateOffer(c *gin.Context) {
	var req dto.CreateOfferRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, dto.ErrorResponse{
			Error: "Invalid request body",
			Code:  "INVALID_REQUEST",
		})
		return
	}

	// Get user ID if authenticated (optional for offers)
	var userID *uuid.UUID
	if id, exists := c.Get("userID"); exists {
		uid := id.(uuid.UUID)
		userID = &uid
	}

	offer, err := h.offerService.CreateOffer(req, userID)
	if err != nil {
		handleOfferError(c, err)
		return
	}

	c.JSON(http.StatusCreated, dto.CreateOfferResponse{
		Message: "Your solar quote request has been submitted successfully",
		Offer:   dto.OfferFromDomain(offer),
	})
}

// GetOffer retrieves a single offer by ID
// GET /api/v1/offers/:id
func (h *OfferHandler) GetOffer(c *gin.Context) {
	idParam := c.Param("id")
	offerID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, dto.ErrorResponse{
			Error: "Invalid offer ID format",
			Code:  "INVALID_ID",
		})
		return
	}

	// Get requesting user ID if authenticated
	var userID *uuid.UUID
	if id, exists := c.Get("userID"); exists {
		uid := id.(uuid.UUID)
		userID = &uid
	}

	offer, err := h.offerService.GetOfferByID(offerID, userID)
	if err != nil {
		handleOfferError(c, err)
		return
	}

	c.JSON(http.StatusOK, dto.OfferFromDomain(offer))
}

// GetMyOffers retrieves all offers for the authenticated user
// GET /api/v1/offers/my
func (h *OfferHandler) GetMyOffers(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, dto.ErrorResponse{
			Error: "Unauthorized",
			Code:  "UNAUTHORIZED",
		})
		return
	}

	params := parseOfferListParams(c)
	offers, total, err := h.offerService.GetUserOffers(userID.(uuid.UUID), params)
	if err != nil {
		handleOfferError(c, err)
		return
	}

	c.JSON(http.StatusOK, dto.NewPaginatedResponse(
		dto.OfferListFromDomain(offers),
		params.Page,
		params.PageSize,
		total,
	))
}

// ListOffers retrieves all offers (for contractors/admins)
// GET /api/v1/offers
func (h *OfferHandler) ListOffers(c *gin.Context) {
	params := parseOfferListParams(c)
	offers, total, err := h.offerService.ListOffers(params)
	if err != nil {
		handleOfferError(c, err)
		return
	}

	c.JSON(http.StatusOK, dto.NewPaginatedResponse(
		dto.OfferListFromDomain(offers),
		params.Page,
		params.PageSize,
		total,
	))
}

// ListPendingOffers retrieves pending offers for contractors
// GET /api/v1/offers/pending
func (h *OfferHandler) ListPendingOffers(c *gin.Context) {
	city := c.Query("city")
	district := c.Query("district")
	limitStr := c.DefaultQuery("limit", "20")
	limit, _ := strconv.Atoi(limitStr)

	offers, err := h.offerService.ListPendingOffers(city, district, limit)
	if err != nil {
		handleOfferError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"offers": dto.OfferListFromDomain(offers),
		"count":  len(offers),
	})
}

// UpdateOfferStatus updates an offer's status
// PATCH /api/v1/offers/:id/status
func (h *OfferHandler) UpdateOfferStatus(c *gin.Context) {
	idParam := c.Param("id")
	offerID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, dto.ErrorResponse{
			Error: "Invalid offer ID format",
			Code:  "INVALID_ID",
		})
		return
	}

	var req dto.UpdateOfferStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, dto.ErrorResponse{
			Error: "Invalid request body",
			Code:  "INVALID_REQUEST",
		})
		return
	}

	// Get requesting user ID
	var userID *uuid.UUID
	if id, exists := c.Get("userID"); exists {
		uid := id.(uuid.UUID)
		userID = &uid
	}

	status := domain.OfferStatus(req.Status)
	if err := h.offerService.UpdateOfferStatus(offerID, status, userID); err != nil {
		handleOfferError(c, err)
		return
	}

	c.JSON(http.StatusOK, dto.MessageResponse{Message: "Offer status updated successfully"})
}

// CancelOffer cancels an offer
// POST /api/v1/offers/:id/cancel
func (h *OfferHandler) CancelOffer(c *gin.Context) {
	idParam := c.Param("id")
	offerID, err := uuid.Parse(idParam)
	if err != nil {
		c.JSON(http.StatusBadRequest, dto.ErrorResponse{
			Error: "Invalid offer ID format",
			Code:  "INVALID_ID",
		})
		return
	}

	// Get requesting user ID
	var userID *uuid.UUID
	if id, exists := c.Get("userID"); exists {
		uid := id.(uuid.UUID)
		userID = &uid
	}

	if err := h.offerService.CancelOffer(offerID, userID); err != nil {
		handleOfferError(c, err)
		return
	}

	c.JSON(http.StatusOK, dto.MessageResponse{Message: "Offer cancelled successfully"})
}

// RegisterRoutes registers offer routes on a Gin router group
func (h *OfferHandler) RegisterRoutes(rg *gin.RouterGroup, authMiddleware gin.HandlerFunc, optionalAuthMiddleware gin.HandlerFunc) {
	offers := rg.Group("/offers")
	{
		// Public routes (with optional auth to capture user ID)
		offers.POST("", optionalAuthMiddleware, h.CreateOffer)
		offers.GET("/pending", h.ListPendingOffers) // For contractors browsing
		offers.GET("/:id", optionalAuthMiddleware, h.GetOffer)

		// Protected routes
		protected := offers.Group("")
		protected.Use(authMiddleware)
		{
			protected.GET("", h.ListOffers)     // Admin/Contractor list all
			protected.GET("/my", h.GetMyOffers) // Customer's own offers
			protected.PATCH("/:id/status", h.UpdateOfferStatus)
			protected.POST("/:id/cancel", h.CancelOffer)
		}
	}
}

// ----------------------------------------------------------------------------
// Helper Functions
// ----------------------------------------------------------------------------

func parseOfferListParams(c *gin.Context) domain.ListOffersParams {
	params := domain.DefaultListOffersParams()

	if page, err := strconv.Atoi(c.DefaultQuery("page", "1")); err == nil && page > 0 {
		params.Page = page
	}
	if pageSize, err := strconv.Atoi(c.DefaultQuery("page_size", "20")); err == nil && pageSize > 0 && pageSize <= 100 {
		params.PageSize = pageSize
	}
	if status := c.Query("status"); status != "" {
		s := domain.OfferStatus(status)
		params.Status = &s
	}
	if city := c.Query("city"); city != "" {
		params.City = city
	}
	if district := c.Query("district"); district != "" {
		params.District = district
	}
	if offerType := c.Query("offer_type"); offerType != "" {
		t := domain.OfferType(offerType)
		params.OfferType = &t
	}
	if minArea, err := strconv.ParseFloat(c.Query("min_roof_area"), 64); err == nil {
		params.MinRoofArea = &minArea
	}
	if maxArea, err := strconv.ParseFloat(c.Query("max_roof_area"), 64); err == nil {
		params.MaxRoofArea = &maxArea
	}
	if sortBy := c.Query("sort_by"); sortBy != "" {
		params.SortBy = sortBy
	}
	if sortDir := c.Query("sort_dir"); sortDir != "" {
		params.SortDir = sortDir
	}

	return params
}

func handleOfferError(c *gin.Context, err error) {
	var domainErr *domain.DomainError
	if errors.As(err, &domainErr) {
		if errors.Is(domainErr.Err, domain.ErrValidation) {
			details := make(map[string]string)
			if domainErr.Field != "" {
				details[domainErr.Field] = domainErr.Message
			}
			c.JSON(http.StatusBadRequest, dto.ErrorResponse{
				Error:   domainErr.Message,
				Code:    "VALIDATION_ERROR",
				Details: details,
			})
			return
		}
	}

	switch {
	case errors.Is(err, domain.ErrNotFound):
		c.JSON(http.StatusNotFound, dto.ErrorResponse{
			Error: "Offer not found",
			Code:  "NOT_FOUND",
		})
	case errors.Is(err, domain.ErrForbidden):
		c.JSON(http.StatusForbidden, dto.ErrorResponse{
			Error: "You do not have permission to perform this action",
			Code:  "FORBIDDEN",
		})
	case errors.Is(err, domain.ErrValidation):
		c.JSON(http.StatusBadRequest, dto.ErrorResponse{
			Error: err.Error(),
			Code:  "VALIDATION_ERROR",
		})
	default:
		c.JSON(http.StatusInternalServerError, dto.ErrorResponse{
			Error: "An unexpected error occurred",
			Code:  "INTERNAL_ERROR",
		})
	}
}
