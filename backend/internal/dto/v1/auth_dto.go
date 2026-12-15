package v1dto

import (
	"time"

	"badminton-court-booking/backend/internal/models"
)

type RegisterRequest struct {
	FullName string `json:"full_name" binding:"required,min=2,max=150"`
	Email    string `json:"email" binding:"required,email,max=254"`
	Phone    string `json:"phone" binding:"required,min=9,max=20"`
	Password string `json:"password" binding:"required,min=6,max=72"`
}

type UserResponse struct {
	ID        int64     `json:"id"`
	FullName  string    `json:"full_name"`
	Email     string    `json:"email"`
	Phone     string    `json:"phone"`
	RoleCode  string    `json:"role_code"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"created_at"`
}

func MapUserToResponse(u *models.User) UserResponse {
	roleCode := ""
	if u.Role != nil {
		roleCode = u.Role.Code
	}
	return UserResponse{
		ID:        u.ID,
		FullName:  u.FullName,
		Email:     u.Email,
		Phone:     u.Phone,
		RoleCode:  roleCode,
		Status:    u.Status,
		CreatedAt: u.CreatedAt,
	}
}
