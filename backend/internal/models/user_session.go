package models

import "time"

type UserSession struct {
	ID             int64      `gorm:"column:id;primaryKey;autoIncrement"`
	UserID         int64      `gorm:"column:user_id;not null"`
	TokenHash      string     `gorm:"column:token_hash;not null"`
	CreatedAt      time.Time  `gorm:"column:created_at"`
	ExpiresAt      time.Time  `gorm:"column:expires_at;not null"`
	LastAccessedAt time.Time  `gorm:"column:last_accessed_at;not null"`
	RevokedAt      *time.Time `gorm:"column:revoked_at"`
}

func (UserSession) TableName() string {
	return "user_sessions"
}
