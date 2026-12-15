package app

import (
	v1handler "badminton-court-booking/backend/internal/handler/v1"
	"badminton-court-booking/backend/internal/repository"
	"badminton-court-booking/backend/internal/routes"
	v1routes "badminton-court-booking/backend/internal/routes/v1"
	v1service "badminton-court-booking/backend/internal/service/v1"
)

type CourtModule struct {
	routes routes.Route
}

func NewCourtModule(ctx *ModuleContext) *CourtModule {
	courtRepo := repository.NewCourtRepository(ctx.DB)
	courtSvc := v1service.NewCourtService(courtRepo)
	courtHandler := v1handler.NewCourtHandler(courtSvc)
	courtRoutes := v1routes.NewCourtRoutes(courtHandler)

	return &CourtModule{
		routes: courtRoutes,
	}
}

func (m *CourtModule) Routes() routes.Route {
	return m.routes
}
