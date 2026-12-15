# ============================================================================
# Makefile — Online Badminton Court Booking System
# Quy ước tên lệnh theo nhóm: db-* (PostgreSQL/Docker), be-* (Backend), fe-* (Frontend)
# ============================================================================

-include .env
export

MIGRATIONS_DIR ?= backend/migrations

help: ## Hiển thị danh sách lệnh hỗ trợ
	@grep -h -E '^[a-zA-Z_-]+:.*?## .*$$' $(firstword $(MAKEFILE_LIST)) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'

db-up: ## Khởi chạy container PostgreSQL 18 (Docker Compose)
	docker compose up -d

db-down: ## Dừng container PostgreSQL 18 (giữ nguyên volume dữ liệu)
	docker compose down

db-logs: ## Xem log realtime của container PostgreSQL 18
	docker compose logs -f postgres

db-status: ## Kiểm tra trạng thái container PostgreSQL 18
	docker compose ps

db-migrate-up: ## Chạy SQL migration khởi tạo 22 bảng (000001_init.up.sql)
	@docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U $(POSTGRES_USER) -d $(POSTGRES_DB) < $(MIGRATIONS_DIR)/000001_init.up.sql
	@echo "Migration UP completed (22 tables created)."

db-migrate-down: ## Rollback xóa toàn bộ 22 bảng (000001_init.down.sql)
	@docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U $(POSTGRES_USER) -d $(POSTGRES_DB) < $(MIGRATIONS_DIR)/000001_init.down.sql
	@echo "Migration DOWN completed."

db-seed: ## Chạy script seed dữ liệu mẫu (sẵn sàng sau INFRA-02)
	@if [ ! -f backend/cmd/seed/main.go ]; then \
		echo "backend/cmd/seed/main.go chưa tồn tại (sẽ tạo ở INFRA-02)."; \
		exit 1; \
	fi
	cd backend && go run ./cmd/seed

db-reset: ## Xóa sạch, dựng lại 22 bảng & nạp lại dữ liệu mẫu (local dev)
	$(MAKE) db-migrate-down
	$(MAKE) db-migrate-up
	@if [ -f backend/cmd/seed/main.go ]; then \
		$(MAKE) db-seed; \
	else \
		echo "Bỏ qua db-seed vì INFRA-02 chưa tạo backend/cmd/seed/main.go."; \
	fi

be-run: ## Khởi chạy Backend API Server (Go)
	cd backend && go run ./cmd/api

be-check: ## Kiểm tra biên dịch và go vet cho Backend (Go)
	@if [ ! -f backend/go.mod ]; then \
		echo "SKIPPED: backend/go.mod chưa tồn tại (sẽ tạo ở INFRA-02)."; \
	else \
		cd backend && go vet ./... && go build ./...; \
	fi

fe-dev: ## Khởi chạy Frontend Dev Server (React + Vite, cổng 5173)
	cd frontend && npm run dev

fe-build: ## Build kiểm tra TypeScript & Vite cho Frontend (React)
	@if [ ! -f frontend/package.json ]; then \
		echo "SKIPPED: frontend/package.json chưa tồn tại (sẽ tạo ở INFRA-03)."; \
	else \
		cd frontend && npm run build; \
	fi

dev: ## Khởi chạy đồng thời Backend (8080) và Frontend (5173); Ctrl+C dừng cả hai
	@trap 'kill 0' INT TERM EXIT; \
	(cd backend && go run ./cmd/api) & \
	(cd frontend && npm run dev) & \
	wait

verify: be-check fe-build ## Chạy kiểm tra nhanh cả Backend và Frontend

.PHONY: help db-up db-down db-logs db-status db-migrate-up db-migrate-down db-seed db-reset be-run be-check fe-dev fe-build dev verify
