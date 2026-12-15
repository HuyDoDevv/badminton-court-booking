package middleware

import (
	"bytes"
	"fmt"
	"log"
	"regexp"
	"runtime/debug"
	"strings"

	"badminton-court-booking/backend/internal/utils"

	"github.com/gin-gonic/gin"
)

var stackLineRegex = regexp.MustCompile(`(.+\.go:\d+)`)

// RecoveryMiddleware catches panics and unhandled ctx.Errors from middlewares/handlers
// and returns a structured, detailed JSON error response.
func RecoveryMiddleware(appEnv string) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		defer func() {
			if rec := recover(); rec != nil {
				stack := debug.Stack()
				stackAt := extractFirstStackLine(stack)
				traceID, _ := ctx.Get(utils.TraceIDContextKey)

				log.Printf("[PANIC] trace_id=%v method=%s path=%s panic=%v at=%s",
					traceID, ctx.Request.Method, ctx.Request.URL.Path, rec, stackAt)

				if appEnv == "development" {
					utils.ResponseError(ctx, utils.NewErrorWithDetails(
						"Lỗi hệ thống bất ngờ (panic)",
						utils.ErrCodeInternal,
						gin.H{
							"panic":    fmt.Sprintf("%v", rec),
							"stack_at": stackAt,
						},
					))
					return
				}

				utils.ResponseError(ctx, utils.NewError("Đã xảy ra lỗi hệ thống, vui lòng thử lại sau", utils.ErrCodeInternal))
			}
		}()

		ctx.Next()

		// Handle any errors attached via ctx.Error(...) if response was not yet written.
		if len(ctx.Errors) > 0 && !ctx.Writer.Written() {
			utils.ResponseError(ctx, ctx.Errors.Last().Err)
		}
	}
}

func extractFirstStackLine(stack []byte) string {
	lines := bytes.Split(stack, []byte("\n"))
	for _, line := range lines {
		if bytes.Contains(line, []byte(".go")) &&
			!bytes.Contains(line, []byte("/runtime/")) &&
			!bytes.Contains(line, []byte("/debug/")) &&
			!bytes.Contains(line, []byte("recovery_middleware.go")) {
			clean := strings.TrimSpace(string(line))
			if match := stackLineRegex.FindStringSubmatch(clean); len(match) > 1 {
				return match[1]
			}
			return clean
		}
	}
	return ""
}
