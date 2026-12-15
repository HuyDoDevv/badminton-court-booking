package repository

import (
	"context"
	"errors"
	"time"

	"badminton-court-booking/backend/internal/db"
	"badminton-court-booking/backend/internal/models"

	"gorm.io/gorm"
)

type gormSessionRepository struct {
	conn *gorm.DB
}

func NewSessionRepository(conn *gorm.DB) SessionRepository {
	return &gormSessionRepository{conn: conn}
}

func (r *gormSessionRepository) Create(ctx context.Context, session *models.UserSession) error {
	return db.DBFromContext(ctx, r.conn).Create(session).Error
}

func (r *gormSessionRepository) FindActiveByTokenHash(ctx context.Context, tokenHash string) (*models.UserSession, error) {
	var session models.UserSession
	err := db.DBFromContext(ctx, r.conn).
		Where("token_hash = ? AND revoked_at IS NULL", tokenHash).
		First(&session).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &session, nil
}

func (r *gormSessionRepository) TouchLastAccessed(ctx context.Context, id int64, now time.Time) error {
	return db.DBFromContext(ctx, r.conn).
		Model(&models.UserSession{}).
		Where("id = ?", id).
		Update("last_accessed_at", now).Error
}

func (r *gormSessionRepository) RevokeByID(ctx context.Context, id int64, now time.Time) error {
	return db.DBFromContext(ctx, r.conn).
		Model(&models.UserSession{}).
		Where("id = ? AND revoked_at IS NULL", id).
		Update("revoked_at", now).Error
}

func (r *gormSessionRepository) RevokeAllByUserID(ctx context.Context, userID int64, now time.Time) error {
	return db.DBFromContext(ctx, r.conn).
		Model(&models.UserSession{}).
		Where("user_id = ? AND revoked_at IS NULL", userID).
		Update("revoked_at", now).Error
}
