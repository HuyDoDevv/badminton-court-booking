package v1routes

import (
	v1handler "badminton-court-booking/backend/internal/handler/v1"

	"github.com/gin-gonic/gin"
)

type CourtRoutes struct {
	handler *v1handler.CourtHandler
}

func NewCourtRoutes(handler *v1handler.CourtHandler) *CourtRoutes {
	return &CourtRoutes{handler: handler}
}

func (cr *CourtRoutes) Register(r *gin.RouterGroup) {
	courts := r.Group("/courts")
	{
		courts.GET("", cr.handler.ListCourts)
		courts.GET("/:id", cr.handler.GetCourtByID)
	}
}
