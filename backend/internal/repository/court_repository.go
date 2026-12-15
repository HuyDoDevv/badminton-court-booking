package repository

import (
	"context"
	"errors"

	"badminton-court-booking/backend/internal/db"
	"badminton-court-booking/backend/internal/models"

	"gorm.io/gorm"
)

type gormCourtRepository struct {
	conn *gorm.DB
}

func NewCourtRepository(conn *gorm.DB) CourtRepository {
	return &gormCourtRepository{conn: conn}
}

func (r *gormCourtRepository) FindAllActive(ctx context.Context) ([]models.Court, error) {
	var courts []models.Court
	err := db.DBFromContext(ctx, r.conn).
		Where("status = ?", "ACTIVE").
		Order("id ASC").
		Find(&courts).Error
	if err != nil {
		return nil, err
	}
	return courts, nil
}

func (r *gormCourtRepository) FindByID(ctx context.Context, id int64) (*models.Court, error) {
	var court models.Court
	err := db.DBFromContext(ctx, r.conn).
		Where("id = ?", id).
		First(&court).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &court, nil
}
