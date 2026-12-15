package routes

import (
	"context"
	"net/http"
	"time"

	"badminton-court-booking/backend/internal/db"
	"badminton-court-booking/backend/internal/middleware"
	"badminton-court-booking/backend/internal/utils"
	"badminton-court-booking/backend/internal/validation"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// Route is implemented by each domain route group under /api/v1.
type Route interface {
	Register(r *gin.RouterGroup)
}

// RegisterRoutes attaches global middlewares, /api/v1/health, module routes, and standard 404 JSON.
func RegisterRoutes(r *gin.Engine, appEnv string, conn *gorm.DB, routers ...Route) {
	r.Use(
		gin.Logger(),
		middleware.TraceMiddleware(),
		middleware.RecoveryMiddleware(appEnv),
	)

	v1 := r.Group("/api/v1")

	v1.GET("/health", func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()

		if err := db.Ping(ctx, conn); err != nil {
			utils.ResponseError(c, utils.WrapError(err, "Không thể kết nối cơ sở dữ liệu", utils.ErrCodeServiceUnavailable))
			return
		}

		utils.ResponseSuccess(c, http.StatusOK, "Hệ thống hoạt động bình thường", gin.H{
			"status":   "ok",
			"database": "connected",
		})
	})

	if appEnv == "development" {
		registerDevTestRoutes(v1)
	}

	for _, route := range routers {
		route.Register(v1)
	}

	r.NoRoute(func(c *gin.Context) {
		utils.ResponseError(c, utils.NewError("Đường dẫn không tồn tại", utils.ErrCodeNotFound))
	})
}

type devTestFlowRequest struct {
	FullName   string `json:"full_name" binding:"required,min=2"`
	Email      string `json:"email" binding:"required,email"`
	CourtCount int    `json:"court_count" binding:"required,gte=1,lte=5"`
}

func registerDevTestRoutes(v1 *gin.RouterGroup) {
	dev := v1.Group("/dev")

	// Test luồng Request Binding -> Validation tiếng Việt -> ResponseSuccess
	dev.POST("/test-flow", func(c *gin.Context) {
		var req devTestFlowRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			utils.ResponseValidator(c, validation.HandleValidationErrors(err))
			return
		}
		utils.ResponseSuccess(c, http.StatusOK, "Kiểm tra luồng request/response thành công", req)
	})

	// Test luồng AppError -> ResponseError theo mã lỗi
	dev.GET("/test-error", func(c *gin.Context) {
		code := utils.ErrorCode(c.DefaultQuery("code", string(utils.ErrCodeSlotConflict)))
		utils.ResponseError(c, utils.NewError("Lỗi giả lập để kiểm tra luồng middleware/response", code))
	})

	// Test luồng RecoveryMiddleware bắt panic không sập server
	dev.GET("/test-panic", func(c *gin.Context) {
		panic("giả lập panic để kiểm tra RecoveryMiddleware")
	})
}
