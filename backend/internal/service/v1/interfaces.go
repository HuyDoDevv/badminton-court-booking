package v1service

import (
	"context"

	v1dto "badminton-court-booking/backend/internal/dto/v1"
	"badminton-court-booking/backend/internal/models"
)

type CourtService interface {
	ListActiveCourts(ctx context.Context) ([]models.Court, error)
	GetCourtByID(ctx context.Context, id int64) (*models.Court, error)
}

type AuthService interface {
	Register(ctx context.Context, req v1dto.RegisterRequest) (*models.User, error)
}
