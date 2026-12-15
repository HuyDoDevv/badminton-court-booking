package app

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"badminton-court-booking/backend/internal/config"
	"badminton-court-booking/backend/internal/db"
	"badminton-court-booking/backend/internal/routes"
	"badminton-court-booking/backend/internal/validation"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// Module is implemented by each domain module wired in internal/app/<domain>_module.go.
type Module interface {
	Routes() routes.Route
}

// ModuleContext holds shared dependencies injected into domain modules.
type ModuleContext struct {
	Config    *config.Config
	DB        *gorm.DB
	TxManager db.TransactionManager
}

type Application struct {
	config *config.Config
	router *gin.Engine
}

func NewApplication(cfg *config.Config) (*Application, error) {
	if err := validation.InitValidator(); err != nil {
		return nil, fmt.Errorf("init validator: %w", err)
	}

	if cfg.AppEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	conn, err := db.NewPostgresDB(cfg)
	if err != nil {
		return nil, fmt.Errorf("init database: %w", err)
	}

	r := gin.New()
	app := &Application{
		config: cfg,
		router: r,
	}

	app.registerModules(&ModuleContext{
		Config:    cfg,
		DB:        conn,
		TxManager: db.NewGormTransactionManager(conn),
	})

	return app, nil
}

func (a *Application) registerModules(ctx *ModuleContext) {
	modules := []Module{
		NewAuthModule(ctx),
		NewCourtModule(ctx),
	}

	moduleRoutes := make([]routes.Route, 0, len(modules))
	for _, m := range modules {
		moduleRoutes = append(moduleRoutes, m.Routes())
	}

	routes.RegisterRoutes(a.router, a.config.AppEnv, ctx.DB, moduleRoutes...)
}

// Run starts the HTTP server with graceful shutdown on SIGINT/SIGTERM/SIGHUP.
func (a *Application) Run() error {
	srv := &http.Server{
		Addr:              a.config.ServerAddress,
		Handler:           a.router,
		ReadHeaderTimeout: 10 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM, syscall.SIGHUP)
	defer stop()

	errCh := make(chan error, 1)
	go func() {
		log.Printf("API server listening on %s (env=%s, tz=%s)", srv.Addr, a.config.AppEnv, a.config.TimeZone)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
		close(errCh)
	}()

	select {
	case err := <-errCh:
		return err
	case <-ctx.Done():
		log.Println("Shutting down API server gracefully...")
		srv.SetKeepAlivesEnabled(false)
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return srv.Shutdown(shutdownCtx)
	}
}
