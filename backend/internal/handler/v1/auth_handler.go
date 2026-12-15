package v1handler

import (
	"net/http"

	v1dto "badminton-court-booking/backend/internal/dto/v1"
	v1service "badminton-court-booking/backend/internal/service/v1"
	"badminton-court-booking/backend/internal/utils"
	"badminton-court-booking/backend/internal/validation"

	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	service v1service.AuthService
}

func NewAuthHandler(service v1service.AuthService) *AuthHandler {
	return &AuthHandler{service: service}
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req v1dto.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ResponseValidator(c, validation.HandleValidationErrors(err))
		return
	}

	user, err := h.service.Register(c.Request.Context(), req)
	if err != nil {
		utils.ResponseError(c, err)
		return
	}

	utils.ResponseSuccess(c, http.StatusCreated, "Đăng ký tài khoản thành công", v1dto.MapUserToResponse(user))
}
