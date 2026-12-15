package main

import (
	"context"
	"fmt"
	"log"
	"time"

	"badminton-court-booking/backend/internal/config"
	"badminton-court-booking/backend/internal/db"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func main() {
	cfg, err := config.NewConfig()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	if cfg.Seed.AdminEmail == "" || cfg.Seed.AdminPassword == "" ||
		cfg.Seed.StaffEmail == "" || cfg.Seed.StaffPassword == "" ||
		cfg.Seed.CustomerEmail == "" || cfg.Seed.CustomerPassword == "" {
		log.Fatal("Missing SEED_*_EMAIL or SEED_*_PASSWORD variables in .env")
	}

	conn, err := db.NewPostgresDB(cfg)
	if err != nil {
		log.Fatalf("Failed to connect database: %v", err)
	}

	txMgr := db.NewGormTransactionManager(conn)
	err = txMgr.WithinTransaction(context.Background(), func(txCtx context.Context) error {
		tx := db.DBFromContext(txCtx, conn)

		if err := seedRoles(tx); err != nil {
			return fmt.Errorf("seed roles: %w", err)
		}
		adminID, err := seedUsers(tx, cfg.Seed)
		if err != nil {
			return fmt.Errorf("seed users: %w", err)
		}
		if err := seedCourts(tx); err != nil {
			return fmt.Errorf("seed courts: %w", err)
		}
		if err := seedOperatingHours(tx, adminID); err != nil {
			return fmt.Errorf("seed operating_hours: %w", err)
		}
		if err := seedTimeSlots(tx); err != nil {
			return fmt.Errorf("seed time_slots: %w", err)
		}
		if err := seedPriceRules(tx, adminID, cfg.Location); err != nil {
			return fmt.Errorf("seed price_rules: %w", err)
		}
		if err := seedSystemSettings(tx, adminID); err != nil {
			return fmt.Errorf("seed system_settings: %w", err)
		}
		if err := seedCourtSlots(tx, cfg.Location); err != nil {
			return fmt.Errorf("seed court_slots: %w", err)
		}
		return nil
	})
	if err != nil {
		log.Fatalf("Seed failed: %v", err)
	}

	log.Println("Seed completed successfully (idempotent).")
}

func seedRoles(tx *gorm.DB) error {
	roles := []struct {
		code, name, desc string
	}{
		{"CUSTOMER", "Khách hàng", "Người dùng tự đặt sân và quản lý đơn của mình"},
		{"STAFF", "Nhân viên", "Nhân viên vận hành sân, xác minh thanh toán và hoàn tiền"},
		{"ADMIN", "Quản trị viên", "Chủ sân, kế thừa toàn bộ quyền Staff và quyền quản trị/báo cáo"},
	}
	for _, r := range roles {
		if err := tx.Exec(
			`INSERT INTO roles (code, name, description) VALUES (?, ?, ?) ON CONFLICT (code) DO NOTHING`,
			r.code, r.name, r.desc,
		).Error; err != nil {
			return err
		}
	}
	return nil
}

func seedUsers(tx *gorm.DB, seedCfg config.SeedConfig) (int64, error) {
	roleIDs := make(map[string]int64)
	rows, err := tx.Raw(`SELECT id, code FROM roles`).Rows()
	if err != nil {
		return 0, err
	}
	defer rows.Close()
	for rows.Next() {
		var id int64
		var code string
		if err := rows.Scan(&id, &code); err != nil {
			return 0, err
		}
		roleIDs[code] = id
	}

	accounts := []struct {
		roleCode string
		fullName string
		email    string
		phone    string
		password string
	}{
		{"ADMIN", "Quản trị viên Sân Cầu Lông", seedCfg.AdminEmail, "0900000001", seedCfg.AdminPassword},
		{"STAFF", "Nhân viên Vận Hành", seedCfg.StaffEmail, "0900000002", seedCfg.StaffPassword},
		{"CUSTOMER", "Khách hàng Mẫu", seedCfg.CustomerEmail, "0900000003", seedCfg.CustomerPassword},
	}

	for _, acc := range accounts {
		hash, err := bcrypt.GenerateFromPassword([]byte(acc.password), bcrypt.DefaultCost)
		if err != nil {
			return 0, err
		}
		if err := tx.Exec(
			`INSERT INTO users (role_id, full_name, email, phone, password_hash, status)
			 VALUES (?, ?, ?, ?, ?, 'ACTIVE')
			 ON CONFLICT (email) DO NOTHING`,
			roleIDs[acc.roleCode], acc.fullName, acc.email, acc.phone, string(hash),
		).Error; err != nil {
			return 0, err
		}
	}

	var adminID int64
	if err := tx.Raw(`SELECT id FROM users WHERE email = ?`, seedCfg.AdminEmail).Scan(&adminID).Error; err != nil {
		return 0, err
	}
	if adminID == 0 {
		return 0, fmt.Errorf("admin user not found after seeding")
	}
	return adminID, nil
}

func seedCourts(tx *gorm.DB) error {
	for i := 1; i <= 5; i++ {
		code := fmt.Sprintf("S%d", i)
		name := fmt.Sprintf("Sân %d", i)
		desc := fmt.Sprintf("Sân cầu lông tiêu chuẩn thảm PVC — %s", name)
		if err := tx.Exec(
			`INSERT INTO courts (code, name, description, status)
			 VALUES (?, ?, ?, 'ACTIVE')
			 ON CONFLICT (code) DO NOTHING`,
			code, name, desc,
		).Error; err != nil {
			return err
		}
	}
	return nil
}

func seedOperatingHours(tx *gorm.DB, adminID int64) error {
	for day := 1; day <= 7; day++ {
		if err := tx.Exec(
			`INSERT INTO operating_hours (day_of_week, open_time, close_time, is_open, updated_by)
			 VALUES (?, '05:00:00', '23:00:00', TRUE, ?)
			 ON CONFLICT (day_of_week) DO NOTHING`,
			day, adminID,
		).Error; err != nil {
			return err
		}
	}
	return nil
}

func seedTimeSlots(tx *gorm.DB) error {
	for hour := 5; hour < 23; hour++ {
		start := fmt.Sprintf("%02d:00:00", hour)
		end := fmt.Sprintf("%02d:00:00", hour+1)
		if err := tx.Exec(
			`INSERT INTO time_slots (start_time, end_time)
			 VALUES (?, ?)
			 ON CONFLICT (start_time, end_time) DO NOTHING`,
			start, end,
		).Error; err != nil {
			return err
		}
	}
	return nil
}

func seedPriceRules(tx *gorm.DB, adminID int64, loc *time.Location) error {
	var courtIDs []int64
	if err := tx.Raw(`SELECT id FROM courts ORDER BY id ASC`).Scan(&courtIDs).Error; err != nil {
		return err
	}

	effectiveFrom := time.Now().In(loc).Format("2006-01-02")

	for _, courtID := range courtIDs {
		for day := 1; day <= 7; day++ {
			normalPrice := int64(70000)
			peakPrice := int64(100000)
			if day >= 6 { // Thứ 7 & Chủ nhật
				normalPrice = 100000
				peakPrice = 120000
			}

			windows := []struct {
				start, end string
				price      int64
			}{
				{"05:00:00", "17:00:00", normalPrice},
				{"17:00:00", "23:00:00", peakPrice},
			}

			for _, w := range windows {
				if err := tx.Exec(
					`INSERT INTO price_rules (court_id, day_of_week, start_time, end_time, price, effective_from, is_active, created_by)
					 SELECT ?, ?, ?, ?, ?, ?, TRUE, ?
					 WHERE NOT EXISTS (
						SELECT 1 FROM price_rules
						WHERE court_id = ? AND day_of_week = ? AND start_time = ? AND end_time = ? AND is_active = TRUE
					 )`,
					courtID, day, w.start, w.end, w.price, effectiveFrom, adminID,
					courtID, day, w.start, w.end,
				).Error; err != nil {
					return err
				}
			}
		}
	}
	return nil
}

func seedSystemSettings(tx *gorm.DB, adminID int64) error {
	settings := []struct {
		key   string
		value string
		desc  string
	}{
		{"slot_duration_minutes", `60`, "Đơn vị đặt sân mỗi khung giờ (phút)"},
		{"hold_duration_minutes", `15`, "Thời gian giữ chỗ chờ gửi thông tin chuyển khoản (phút)"},
		{"verification_target_minutes", `30`, "Mục tiêu xác minh thanh toán trong giờ hỗ trợ (phút)"},
		{"minimum_booking_lead_minutes", `60`, "Thời gian đặt trước tối thiểu tính đến giờ bắt đầu sớm nhất (phút)"},
		{"maximum_advance_days", `7`, "Số ngày lịch đặt trước tối đa tính từ hôm nay (D..D+7)"},
		{"cancellation_lead_minutes", `120`, "Thời gian tối thiểu trước giờ chơi để khách được hủy hoàn 100% (phút)"},
		{"refund_deadline_hours", `24`, "Thời hạn tối đa xử lý hoàn tiền từ lúc đủ điều kiện (giờ)"},
		{"additional_payment_minutes", `30`, "Thời hạn khách chuyển bổ sung khi thiếu tiền (chặn trần bởi giờ chơi)"},
		{"timezone", `"Asia/Ho_Chi_Minh"`, "Múi giờ nghiệp vụ chuẩn của hệ thống"},
		{"support_hours", `{"start":"05:00","end":"23:00"}`, "Khung giờ hỗ trợ xác minh thanh toán"},
		{"receiving_bank_account", `{"bank_name":"Vietcombank","account_number":"0123456789","account_holder":"SAN CAU LONG DEMO"}`, "Tài khoản ngân hàng nhận tiền chuyển khoản của cơ sở"},
	}

	for _, s := range settings {
		if err := tx.Exec(
			`INSERT INTO system_settings (setting_key, setting_value, description, updated_by)
			 VALUES (?, ?::jsonb, ?, ?)
			 ON CONFLICT (setting_key) DO NOTHING`,
			s.key, s.value, s.desc, adminID,
		).Error; err != nil {
			return err
		}
	}
	return nil
}

func seedCourtSlots(tx *gorm.DB, loc *time.Location) error {
	var courtIDs []int64
	if err := tx.Raw(`SELECT id FROM courts WHERE status = 'ACTIVE' ORDER BY id ASC`).Scan(&courtIDs).Error; err != nil {
		return err
	}
	var timeSlotIDs []int64
	if err := tx.Raw(`SELECT id FROM time_slots ORDER BY start_time ASC`).Scan(&timeSlotIDs).Error; err != nil {
		return err
	}

	today := time.Now().In(loc)
	for d := 0; d <= 7; d++ {
		slotDate := today.AddDate(0, 0, d).Format("2006-01-02")
		for _, courtID := range courtIDs {
			for _, tsID := range timeSlotIDs {
				if err := tx.Exec(
					`INSERT INTO court_slots (court_id, time_slot_id, slot_date, status)
					 VALUES (?, ?, ?, 'AVAILABLE')
					 ON CONFLICT (court_id, slot_date, time_slot_id) DO NOTHING`,
					courtID, tsID, slotDate,
				).Error; err != nil {
					return err
				}
			}
		}
	}
	return nil
}
