package repository

import (
	"context"
	"time"

	"badminton-court-booking/backend/internal/models"
)

type CourtRepository interface {
	FindAllActive(ctx context.Context) ([]models.Court, error)
	FindByID(ctx context.Context, id int64) (*models.Court, error)
}

type RoleRepository interface {
	FindByCode(ctx context.Context, code string) (*models.Role, error)
}

type UserRepository interface {
	Create(ctx context.Context, user *models.User) error
	FindByID(ctx context.Context, id int64) (*models.User, error)
	FindByEmail(ctx context.Context, email string) (*models.User, error)
	FindByPhone(ctx context.Context, phone string) (*models.User, error)
	Update(ctx context.Context, user *models.User) error
}

type SessionRepository interface {
	Create(ctx context.Context, session *models.UserSession) error
	FindActiveByTokenHash(ctx context.Context, tokenHash string) (*models.UserSession, error)
	TouchLastAccessed(ctx context.Context, id int64, now time.Time) error
	RevokeByID(ctx context.Context, id int64, now time.Time) error
	RevokeAllByUserID(ctx context.Context, userID int64, now time.Time) error
}
