package repository

import (
	"context"

	"badminton-court-booking/backend/internal/models"
)

type CourtRepository interface {
	FindAllActive(ctx context.Context) ([]models.Court, error)
	FindByID(ctx context.Context, id int64) (*models.Court, error)
}
