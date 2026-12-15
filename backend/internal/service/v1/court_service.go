package v1service

import (
	"context"

	"badminton-court-booking/backend/internal/models"
	"badminton-court-booking/backend/internal/repository"
	"badminton-court-booking/backend/internal/utils"
)

type courtService struct {
	courtRepo repository.CourtRepository
}

func NewCourtService(courtRepo repository.CourtRepository) CourtService {
	return &courtService{courtRepo: courtRepo}
}

func (s *courtService) ListActiveCourts(ctx context.Context) ([]models.Court, error) {
	courts, err := s.courtRepo.FindAllActive(ctx)
	if err != nil {
		return nil, utils.WrapError(err, "Không thể lấy danh sách sân", utils.ErrCodeInternal)
	}
	return courts, nil
}

func (s *courtService) GetCourtByID(ctx context.Context, id int64) (*models.Court, error) {
	court, err := s.courtRepo.FindByID(ctx, id)
	if err != nil {
		return nil, utils.WrapError(err, "Không thể lấy thông tin sân", utils.ErrCodeInternal)
	}
	if court == nil {
		return nil, utils.NewError("Không tìm thấy sân", utils.ErrCodeNotFound)
	}
	return court, nil
}
