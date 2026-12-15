package app

import (
	v1handler "badminton-court-booking/backend/internal/handler/v1"
	"badminton-court-booking/backend/internal/repository"
	"badminton-court-booking/backend/internal/routes"
	v1routes "badminton-court-booking/backend/internal/routes/v1"
	v1service "badminton-court-booking/backend/internal/service/v1"
)

type AuthModule struct {
	routes routes.Route
}

func NewAuthModule(ctx *ModuleContext) *AuthModule {
	userRepo := repository.NewUserRepository(ctx.DB)
	roleRepo := repository.NewRoleRepository(ctx.DB)
	authSvc := v1service.NewAuthService(userRepo, roleRepo)
	authHandler := v1handler.NewAuthHandler(authSvc)
	authRoutes := v1routes.NewAuthRoutes(authHandler)

	return &AuthModule{
		routes: authRoutes,
	}
}

func (m *AuthModule) Routes() routes.Route {
	return m.routes
}
