package v1handler

import (
	"net/http"
	"strconv"

	v1dto "badminton-court-booking/backend/internal/dto/v1"
	v1service "badminton-court-booking/backend/internal/service/v1"
	"badminton-court-booking/backend/internal/utils"

	"github.com/gin-gonic/gin"
)

type CourtHandler struct {
	service v1service.CourtService
}

func NewCourtHandler(service v1service.CourtService) *CourtHandler {
	return &CourtHandler{service: service}
}

func (h *CourtHandler) ListCourts(c *gin.Context) {
	courts, err := h.service.ListActiveCourts(c.Request.Context())
	if err != nil {
		utils.ResponseError(c, err)
		return
	}

	utils.ResponseSuccess(c, http.StatusOK, "Lấy danh sách sân thành công", v1dto.MapCourtsToResponses(courts))
}

func (h *CourtHandler) GetCourtByID(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		utils.ResponseError(c, utils.NewError("ID sân phải là số nguyên dương", utils.ErrCodeBadRequest))
		return
	}

	court, err := h.service.GetCourtByID(c.Request.Context(), id)
	if err != nil {
		utils.ResponseError(c, err)
		return
	}

	utils.ResponseSuccess(c, http.StatusOK, "Lấy thông tin sân thành công", v1dto.MapCourtToResponse(*court))
}
