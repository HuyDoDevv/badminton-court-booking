package repository

import (
	"context"
	"errors"

	"badminton-court-booking/backend/internal/db"
	"badminton-court-booking/backend/internal/models"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type gormUserRepository struct {
	conn *gorm.DB
}

func NewUserRepository(conn *gorm.DB) UserRepository {
	return &gormUserRepository{conn: conn}
}

func (r *gormUserRepository) Create(ctx context.Context, user *models.User) error {
	return db.DBFromContext(ctx, r.conn).Omit(clause.Associations).Create(user).Error
}

func (r *gormUserRepository) FindByID(ctx context.Context, id int64) (*models.User, error) {
	var user models.User
	err := db.DBFromContext(ctx, r.conn).Preload("Role").Where("id = ?", id).First(&user).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *gormUserRepository) FindByEmail(ctx context.Context, email string) (*models.User, error) {
	var user models.User
	err := db.DBFromContext(ctx, r.conn).Preload("Role").Where("email = ?", email).First(&user).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *gormUserRepository) FindByPhone(ctx context.Context, phone string) (*models.User, error) {
	var user models.User
	err := db.DBFromContext(ctx, r.conn).Preload("Role").Where("phone = ?", phone).First(&user).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *gormUserRepository) Update(ctx context.Context, user *models.User) error {
	return db.DBFromContext(ctx, r.conn).Omit(clause.Associations).Save(user).Error
}
