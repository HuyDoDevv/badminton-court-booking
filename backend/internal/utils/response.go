package utils

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
)

// TraceIDContextKey is the Gin context key storing the request trace ID.
const TraceIDContextKey = "trace_id"

type ErrorCode string

const (
	ErrCodeBadRequest           ErrorCode = "BAD_REQUEST"
	ErrCodeValidation           ErrorCode = "VALIDATION_ERROR"
	ErrCodeUnauthorized         ErrorCode = "UNAUTHORIZED"
	ErrCodeForbidden            ErrorCode = "FORBIDDEN"
	ErrCodeNotFound             ErrorCode = "NOT_FOUND"
	ErrCodeConflict             ErrorCode = "CONFLICT"
	ErrCodeDuplicateEmailPhone  ErrorCode = "DUPLICATE_EMAIL_OR_PHONE"
	ErrCodeSlotConflict         ErrorCode = "SLOT_CONFLICT"
	ErrCodePriceChanged         ErrorCode = "PRICE_CHANGED"
	ErrCodeDuplicateBankRef     ErrorCode = "DUPLICATE_BANK_REFERENCE"
	ErrCodeMaintenanceConflict  ErrorCode = "MAINTENANCE_CONFLICT"
	ErrCodeUnprocessable        ErrorCode = "UNPROCESSABLE_ENTITY"
	ErrCodeInvalidBookingWindow ErrorCode = "INVALID_BOOKING_WINDOW"
	ErrCodeMissingPriceRule     ErrorCode = "MISSING_PRICE_RULE"
	ErrCodeHoldExpired          ErrorCode = "HOLD_EXPIRED"
	ErrCodeCancelDeadlinePassed ErrorCode = "CANCELLATION_DEADLINE_PASSED"
	ErrCodeInvalidState         ErrorCode = "INVALID_STATE_TRANSITION"
	ErrCodeRefundExceedsPaid    ErrorCode = "REFUND_EXCEEDS_RECEIVED"
	ErrCodeTooManyRequests      ErrorCode = "TOO_MANY_REQUESTS"
	ErrCodeServiceUnavailable   ErrorCode = "SERVICE_UNAVAILABLE"
	ErrCodeInternal             ErrorCode = "INTERNAL_SERVER_ERROR"
)

type AppError struct {
	Message string
	Code    ErrorCode
	Details any
	Err     error
}

func (ae *AppError) Error() string {
	if ae.Err != nil {
		return ae.Message + ": " + ae.Err.Error()
	}
	return ae.Message
}

func (ae *AppError) Unwrap() error {
	return ae.Err
}

type APIResponse struct {
	Status     string `json:"status"`
	Message    string `json:"message,omitempty"`
	Data       any    `json:"data,omitempty"`
	Pagination any    `json:"pagination,omitempty"`
}

func NewError(message string, code ErrorCode) *AppError {
	return &AppError{
		Message: message,
		Code:    code,
	}
}

func NewErrorWithDetails(message string, code ErrorCode, details any) *AppError {
	return &AppError{
		Message: message,
		Code:    code,
		Details: details,
	}
}

func WrapError(err error, message string, code ErrorCode) *AppError {
	return &AppError{
		Err:     err,
		Message: message,
		Code:    code,
	}
}

// ResponseSuccess writes a standard JSON success response (snake_case).
func ResponseSuccess(ctx *gin.Context, status int, message string, data ...any) {
	resp := APIResponse{
		Status:  "success",
		Message: CapitalizeFirst(message),
	}

	if len(data) > 0 && data[0] != nil {
		if m, ok := data[0].(map[string]any); ok {
			if p, exists := m["pagination"]; exists {
				resp.Pagination = p
			}
			if d, exists := m["data"]; exists {
				resp.Data = d
			} else {
				resp.Data = m
			}
		} else {
			resp.Data = data[0]
		}
	}

	ctx.JSON(status, resp)
}

// ResponseError writes a detailed JSON error response including code, message, details, path, and trace_id.
func ResponseError(ctx *gin.Context, err error) {
	traceID, _ := ctx.Get(TraceIDContextKey)

	var appErr *AppError
	if errors.As(err, &appErr) {
		status := httpStatusFromCode(appErr.Code)
		payload := gin.H{
			"code":    appErr.Code,
			"message": CapitalizeFirst(appErr.Message),
			"path":    ctx.Request.URL.Path,
		}
		if traceID != nil && traceID != "" {
			payload["trace_id"] = traceID
		}
		if appErr.Details != nil {
			payload["details"] = appErr.Details
		}
		if appErr.Err != nil {
			payload["detail"] = appErr.Err.Error()
		}

		ctx.AbortWithStatusJSON(status, gin.H{"error": payload})
		return
	}

	payload := gin.H{
		"code":    ErrCodeInternal,
		"message": "Đã xảy ra lỗi hệ thống",
		"detail":  err.Error(),
		"path":    ctx.Request.URL.Path,
	}
	if traceID != nil && traceID != "" {
		payload["trace_id"] = traceID
	}
	ctx.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": payload})
}

// ResponseValidator writes a 400 Bad Request JSON payload for field validation errors.
func ResponseValidator(ctx *gin.Context, details any) {
	ResponseError(ctx, NewErrorWithDetails("Dữ liệu đầu vào không hợp lệ", ErrCodeValidation, details))
}

func ResponseStatusCode(ctx *gin.Context, status int) {
	ctx.Status(status)
}

func httpStatusFromCode(code ErrorCode) int {
	switch code {
	case ErrCodeBadRequest, ErrCodeValidation:
		return http.StatusBadRequest
	case ErrCodeUnauthorized:
		return http.StatusUnauthorized
	case ErrCodeForbidden:
		return http.StatusForbidden
	case ErrCodeNotFound:
		return http.StatusNotFound
	case ErrCodeConflict, ErrCodeDuplicateEmailPhone, ErrCodeSlotConflict, ErrCodePriceChanged,
		ErrCodeDuplicateBankRef, ErrCodeMaintenanceConflict:
		return http.StatusConflict
	case ErrCodeUnprocessable, ErrCodeInvalidBookingWindow, ErrCodeMissingPriceRule,
		ErrCodeHoldExpired, ErrCodeCancelDeadlinePassed, ErrCodeInvalidState, ErrCodeRefundExceedsPaid:
		return http.StatusUnprocessableEntity
	case ErrCodeTooManyRequests:
		return http.StatusTooManyRequests
	case ErrCodeServiceUnavailable:
		return http.StatusServiceUnavailable
	default:
		return http.StatusInternalServerError
	}
}
