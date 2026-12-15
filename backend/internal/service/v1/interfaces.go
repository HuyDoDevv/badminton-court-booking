package v1service

import (
	"context"

	"badminton-court-booking/backend/internal/models"
)

type CourtService interface {
	ListActiveCourts(ctx context.Context) ([]models.Court, error)
	GetCourtByID(ctx context.Context, id int64) (*models.Court, error)
}
