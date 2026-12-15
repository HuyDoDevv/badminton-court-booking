package models

import "time"

const (
	UserStatusActive = "ACTIVE"
	UserStatusLocked = "LOCKED"
)

type User struct {
	ID           int64     `gorm:"column:id;primaryKey;autoIncrement"`
	RoleID       int64     `gorm:"column:role_id;not null"`
	Role         *Role     `gorm:"foreignKey:RoleID;references:ID"`
	FullName     string    `gorm:"column:full_name;not null"`
	Email        string    `gorm:"column:email;not null"`
	Phone        string    `gorm:"column:phone;not null"`
	PasswordHash string    `gorm:"column:password_hash;not null"`
	Status       string    `gorm:"column:status;not null"`
	CreatedAt    time.Time `gorm:"column:created_at"`
	UpdatedAt    time.Time `gorm:"column:updated_at"`
}

func (User) TableName() string {
	return "users"
}
