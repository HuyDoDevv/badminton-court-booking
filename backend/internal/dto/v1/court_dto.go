package v1dto

import (
	"time"

	"badminton-court-booking/backend/internal/models"
)

type CourtResponse struct {
	ID          int64     `json:"id"`
	Code        string    `json:"code"`
	Name        string    `json:"name"`
	Description *string   `json:"description,omitempty"`
	ImageURL    *string   `json:"image_url,omitempty"`
	Status      string    `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

func MapCourtToResponse(c models.Court) CourtResponse {
	return CourtResponse{
		ID:          c.ID,
		Code:        c.Code,
		Name:        c.Name,
		Description: c.Description,
		ImageURL:    c.ImageURL,
		Status:      c.Status,
		CreatedAt:   c.CreatedAt,
		UpdatedAt:   c.UpdatedAt,
	}
}

func MapCourtsToResponses(courts []models.Court) []CourtResponse {
	res := make([]CourtResponse, 0, len(courts))
	for _, c := range courts {
		res = append(res, MapCourtToResponse(c))
	}
	return res
}
