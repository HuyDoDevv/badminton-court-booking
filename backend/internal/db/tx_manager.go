package db

import (
	"context"

	"gorm.io/gorm"
)

type txContextKey struct{}

// TransactionManager coordinates multi-repository database transactions.
type TransactionManager interface {
	WithinTransaction(ctx context.Context, fn func(txCtx context.Context) error) error
}

// GormTransactionManager implements TransactionManager backed by *gorm.DB.
type GormTransactionManager struct {
	conn *gorm.DB
}

func NewGormTransactionManager(conn *gorm.DB) *GormTransactionManager {
	return &GormTransactionManager{conn: conn}
}

func (m *GormTransactionManager) WithinTransaction(ctx context.Context, fn func(txCtx context.Context) error) error {
	if _, ok := txFromContext(ctx); ok {
		return fn(ctx)
	}

	return m.conn.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		txCtx := context.WithValue(ctx, txContextKey{}, tx)
		return fn(txCtx)
	})
}

// DBFromContext returns the active transaction *gorm.DB from ctx if present,
// otherwise falls back to the provided default *gorm.DB bound to ctx.
func DBFromContext(ctx context.Context, fallback *gorm.DB) *gorm.DB {
	if tx, ok := txFromContext(ctx); ok {
		return tx.WithContext(ctx)
	}
	return fallback.WithContext(ctx)
}

func txFromContext(ctx context.Context) (*gorm.DB, bool) {
	if ctx == nil {
		return nil, false
	}
	tx, ok := ctx.Value(txContextKey{}).(*gorm.DB)
	return tx, ok && tx != nil
}
