package v1service

import (
	"context"
	"errors"
	"strings"

	v1dto "badminton-court-booking/backend/internal/dto/v1"
	"badminton-court-booking/backend/internal/models"
	"badminton-court-booking/backend/internal/repository"
	"badminton-court-booking/backend/internal/utils"

	"github.com/jackc/pgx/v5/pgconn"
	"golang.org/x/crypto/bcrypt"
)

type authService struct {
	userRepo repository.UserRepository
	roleRepo repository.RoleRepository
}

func NewAuthService(userRepo repository.UserRepository, roleRepo repository.RoleRepository) AuthService {
	return &authService{
		userRepo: userRepo,
		roleRepo: roleRepo,
	}
}

func (s *authService) Register(ctx context.Context, req v1dto.RegisterRequest) (*models.User, error) {
	fullName := strings.TrimSpace(req.FullName)
	email := strings.ToLower(strings.TrimSpace(req.Email))
	phone := strings.TrimSpace(req.Phone)

	existingByEmail, err := s.userRepo.FindByEmail(ctx, email)
	if err != nil {
		return nil, utils.WrapError(err, "Không thể kiểm tra email", utils.ErrCodeInternal)
	}
	if existingByEmail != nil {
		return nil, utils.NewError("Email đã được sử dụng", utils.ErrCodeDuplicateEmailPhone)
	}

	existingByPhone, err := s.userRepo.FindByPhone(ctx, phone)
	if err != nil {
		return nil, utils.WrapError(err, "Không thể kiểm tra số điện thoại", utils.ErrCodeInternal)
	}
	if existingByPhone != nil {
		return nil, utils.NewError("Số điện thoại đã được sử dụng", utils.ErrCodeDuplicateEmailPhone)
	}

	customerRole, err := s.roleRepo.FindByCode(ctx, models.RoleCodeCustomer)
	if err != nil {
		return nil, utils.WrapError(err, "Không thể lấy vai trò khách hàng", utils.ErrCodeInternal)
	}
	if customerRole == nil {
		return nil, utils.NewError("Vai trò CUSTOMER chưa được khởi tạo trong hệ thống", utils.ErrCodeInternal)
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, utils.WrapError(err, "Không thể mã hóa mật khẩu", utils.ErrCodeInternal)
	}

	user := &models.User{
		RoleID:       customerRole.ID,
		Role:         customerRole,
		FullName:     fullName,
		Email:        email,
		Phone:        phone,
		PasswordHash: string(hash),
		Status:       models.UserStatusActive,
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, utils.NewError("Email hoặc số điện thoại đã được sử dụng", utils.ErrCodeDuplicateEmailPhone)
		}
		return nil, utils.WrapError(err, "Không thể tạo tài khoản", utils.ErrCodeInternal)
	}

	return user, nil
}
