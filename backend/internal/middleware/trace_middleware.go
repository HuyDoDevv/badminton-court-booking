package middleware

import (
	"context"
	"crypto/rand"
	"encoding/hex"

	"badminton-court-booking/backend/internal/utils"

	"github.com/gin-gonic/gin"
)

type traceCtxKey struct{}

// TraceMiddleware attaches a unique X-Trace-ID to every request/response for error tracing.
func TraceMiddleware() gin.HandlerFunc {
	return func(ctx *gin.Context) {
		traceID := ctx.GetHeader("X-Trace-ID")
		if traceID == "" {
			traceID = generateTraceID()
		}

		reqCtx := context.WithValue(ctx.Request.Context(), traceCtxKey{}, traceID)
		ctx.Request = ctx.Request.WithContext(reqCtx)

		ctx.Writer.Header().Set("X-Trace-ID", traceID)
		ctx.Set(utils.TraceIDContextKey, traceID)

		ctx.Next()
	}
}

func generateTraceID() string {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return "trace-fallback"
	}
	return hex.EncodeToString(b)
}
