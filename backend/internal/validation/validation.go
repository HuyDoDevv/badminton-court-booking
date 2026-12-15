package validation

import (
	"errors"
	"fmt"
	"strings"

	"badminton-court-booking/backend/internal/utils"

	"github.com/gin-gonic/gin/binding"
	"github.com/go-playground/validator/v10"
)

// InitValidator verifies and initializes the Gin validator engine.
func InitValidator() error {
	if _, ok := binding.Validator.Engine().(*validator.Validate); !ok {
		return fmt.Errorf("failed to get validator engine")
	}
	return nil
}

// HandleValidationErrors translates Gin/validator errors into detailed Vietnamese snake_case field messages.
func HandleValidationErrors(err error) map[string]string {
	var validationErrors validator.ValidationErrors
	if errors.As(err, &validationErrors) {
		fieldErrors := make(map[string]string, len(validationErrors))

		for _, e := range validationErrors {
			root := strings.Split(e.Namespace(), ".")[0]
			rawPath := strings.TrimPrefix(e.Namespace(), root+".")
			parts := strings.Split(rawPath, ".")

			for i, part := range parts {
				if strings.Contains(part, "[") {
					idx := strings.Index(part, "[")
					base := utils.CamelToSnake(part[:idx])
					index := part[idx:]
					parts[i] = base + index
				} else {
					parts[i] = utils.CamelToSnake(part)
				}
			}

			fieldPath := strings.Join(parts, ".")

			switch e.Tag() {
			case "required":
				fieldErrors[fieldPath] = fmt.Sprintf("%s là bắt buộc", fieldPath)
			case "email":
				fieldErrors[fieldPath] = fmt.Sprintf("%s phải đúng định dạng email", fieldPath)
			case "min":
				fieldErrors[fieldPath] = fmt.Sprintf("%s phải tối thiểu %s ký tự/phần tử", fieldPath, e.Param())
			case "max":
				fieldErrors[fieldPath] = fmt.Sprintf("%s không được vượt quá %s ký tự/phần tử", fieldPath, e.Param())
			case "gt":
				fieldErrors[fieldPath] = fmt.Sprintf("%s phải lớn hơn %s", fieldPath, e.Param())
			case "gte":
				fieldErrors[fieldPath] = fmt.Sprintf("%s phải lớn hơn hoặc bằng %s", fieldPath, e.Param())
			case "lt":
				fieldErrors[fieldPath] = fmt.Sprintf("%s phải nhỏ hơn %s", fieldPath, e.Param())
			case "lte":
				fieldErrors[fieldPath] = fmt.Sprintf("%s phải nhỏ hơn hoặc bằng %s", fieldPath, e.Param())
			case "oneof":
				allowed := strings.Join(strings.Split(e.Param(), " "), ", ")
				fieldErrors[fieldPath] = fmt.Sprintf("%s phải là một trong các giá trị: %s", fieldPath, allowed)
			case "datetime":
				fieldErrors[fieldPath] = fmt.Sprintf("%s phải đúng định dạng %s", fieldPath, e.Param())
			default:
				fieldErrors[fieldPath] = fmt.Sprintf("%s không hợp lệ (%s)", fieldPath, e.Tag())
			}
		}

		return fieldErrors
	}

	return map[string]string{
		"request": err.Error(),
	}
}
