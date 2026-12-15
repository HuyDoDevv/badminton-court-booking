package repository

import (
	"context"
	"errors"

	"badminton-court-booking/backend/internal/db"
	"badminton-court-booking/backend/internal/models"

	"gorm.io/gorm"
)

type gormRoleRepository struct {
	conn *gorm.DB
}

func NewRoleRepository(conn *gorm.DB) RoleRepository {
	return &gormRoleRepository{conn: conn}
}

func (r *gormRoleRepository) FindByCode(ctx context.Context, code string) (*models.Role, error) {
	var role models.Role
	err := db.DBFromContext(ctx, r.conn).Where("code = ?", code).First(&role).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &role, nil
}
