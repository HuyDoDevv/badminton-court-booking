-- ============================================================================
-- HỆ THỐNG ĐẶT SÂN CẦU LÔNG TRỰC TUYẾN
-- Migration 000001: Khởi tạo 22 bảng, 40 khóa ngoại, ràng buộc & chỉ mục
-- Hệ quản trị: PostgreSQL 17 | Múi giờ nghiệp vụ: Asia/Ho_Chi_Minh
-- ============================================================================

-- ----------------------------------------------------------------------------
-- NHÓM 1: TÀI KHOẢN, PHÂN QUYỀN & BẢO MẬT
-- ----------------------------------------------------------------------------

-- 1. roles (Vai trò: CUSTOMER, STAFF, ADMIN)
CREATE TABLE roles (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code        VARCHAR(30)  NOT NULL UNIQUE,
    name        VARCHAR(100) NOT NULL,
    description TEXT         NULL
);

-- 2. users (Tài khoản người dùng)
CREATE TABLE users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_id       BIGINT       NOT NULL REFERENCES roles(id),
    full_name     VARCHAR(150) NOT NULL,
    email         VARCHAR(254) NOT NULL UNIQUE,
    phone         VARCHAR(20)  NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE'
                  CHECK (status IN ('ACTIVE', 'LOCKED')),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 3. password_reset_tokens (Token đặt lại mật khẩu 1 lần, hạn 15 phút)
CREATE TABLE password_reset_tokens (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    BIGINT      NOT NULL REFERENCES users(id),
    token_hash TEXT        NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at    TIMESTAMPTZ NULL,
    revoked_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. user_sessions (Phiên đăng nhập HttpOnly Cookie, tối đa 24h / idle 2h)
CREATE TABLE user_sessions (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id          BIGINT      NOT NULL REFERENCES users(id),
    token_hash       TEXT        NOT NULL UNIQUE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at       TIMESTAMPTZ NOT NULL,
    last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at       TIMESTAMPTZ NULL
);

-- ----------------------------------------------------------------------------
-- NHÓM 2: CẤU HÌNH, SÂN, KHUNG GIỜ, GIÁ & VẬN HÀNH
-- ----------------------------------------------------------------------------

-- 5. operating_hours (Giờ hoạt động theo ngày trong tuần: ISO 1=Thứ 2 .. 7=Chủ nhật)
CREATE TABLE operating_hours (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    day_of_week SMALLINT    NOT NULL UNIQUE CHECK (day_of_week BETWEEN 1 AND 7),
    open_time   TIME        NOT NULL,
    close_time  TIME        NOT NULL,
    is_open     BOOLEAN     NOT NULL DEFAULT TRUE,
    updated_by  BIGINT      NULL REFERENCES users(id),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_operating_hours_range CHECK (open_time < close_time)
);

-- 6. system_settings (Cấu hình chính sách hệ thống dạng JSONB)
CREATE TABLE system_settings (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    setting_key   VARCHAR(100) NOT NULL UNIQUE,
    setting_value JSONB        NOT NULL,
    description   TEXT         NULL,
    updated_by    BIGINT       NULL REFERENCES users(id),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 7. courts (Danh mục sân cầu lông, khởi tạo 5 sân)
CREATE TABLE courts (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code        VARCHAR(30)  NOT NULL UNIQUE,
    name        VARCHAR(100) NOT NULL,
    description TEXT         NULL,
    image_url   TEXT         NULL,
    status      VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE'
                CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 8. time_slots (18 khung giờ mẫu, đơn vị 60 phút: 05:00-06:00 .. 22:00-23:00)
CREATE TABLE time_slots (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    start_time TIME NOT NULL,
    end_time   TIME NOT NULL,
    CONSTRAINT uq_time_slots_range    UNIQUE (start_time, end_time),
    CONSTRAINT chk_time_slots_60min   CHECK (end_time - start_time = INTERVAL '60 minutes')
);

-- 9. price_rules (Bảng giá thuê theo sân, thứ, khung giờ và ngày hiệu lực)
CREATE TABLE price_rules (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    court_id       BIGINT      NOT NULL REFERENCES courts(id),
    day_of_week    SMALLINT    NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
    start_time     TIME        NOT NULL,
    end_time       TIME        NOT NULL,
    price          BIGINT      NOT NULL CHECK (price > 0),
    effective_from DATE        NOT NULL,
    effective_to   DATE        NULL,
    is_active      BOOLEAN     NOT NULL DEFAULT TRUE,
    created_by     BIGINT      NOT NULL REFERENCES users(id),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_price_rules_time CHECK (start_time < end_time),
    CONSTRAINT chk_price_rules_date CHECK (effective_to IS NULL OR effective_to >= effective_from)
);

-- 10. maintenance_schedules (Lịch bảo trì sân)
CREATE TABLE maintenance_schedules (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    court_id   BIGINT      NOT NULL REFERENCES courts(id),
    start_at   TIMESTAMPTZ NOT NULL,
    end_at     TIMESTAMPTZ NOT NULL,
    reason     TEXT        NOT NULL,
    status     VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED'
               CHECK (status IN ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    created_by BIGINT      NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_maintenance_range CHECK (start_at < end_at)
);

-- 11. incidents (Sự cố cơ sở buộc Admin hủy lượt bị ảnh hưởng - BR38, BR45, BR61)
CREATE TABLE incidents (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    court_id    BIGINT       NOT NULL REFERENCES courts(id),
    title       VARCHAR(200) NOT NULL,
    description TEXT         NOT NULL,
    start_at    TIMESTAMPTZ  NOT NULL,
    end_at      TIMESTAMPTZ  NULL,
    status      VARCHAR(30)  NOT NULL DEFAULT 'OPEN'
                CHECK (status IN ('OPEN', 'RESOLVED')),
    created_by  BIGINT       NOT NULL REFERENCES users(id),
    resolved_by BIGINT       NULL REFERENCES users(id),
    resolved_at TIMESTAMPTZ  NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_incidents_range CHECK (end_at IS NULL OR end_at > start_at)
);

-- ----------------------------------------------------------------------------
-- NHÓM 3: ĐẶT SÂN & KHÓA KHUNG GIỜ NGUYÊN TỬ
-- ----------------------------------------------------------------------------

-- 12. court_slots (Khung giờ sân theo từng ngày, dùng để khóa SELECT FOR UPDATE)
CREATE TABLE court_slots (
    id                        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    court_id                  BIGINT      NOT NULL REFERENCES courts(id),
    time_slot_id              BIGINT      NOT NULL REFERENCES time_slots(id),
    slot_date                 DATE        NOT NULL,
    current_booking_detail_id BIGINT      NULL,
    status                    VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE'
                              CHECK (status IN ('AVAILABLE', 'HELD', 'BOOKED', 'IN_USE', 'BLOCKED')),
    hold_expires_at           TIMESTAMPTZ NULL,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_court_slots_identity UNIQUE (court_id, slot_date, time_slot_id)
);

-- 13. bookings (Đơn đặt sân: 1 ngày/đơn, có thể gồm nhiều sân & nhiều khung giờ)
CREATE TABLE bookings (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code                VARCHAR(40)  NOT NULL UNIQUE,
    customer_id         BIGINT       NULL REFERENCES users(id),
    created_by_user_id  BIGINT       NOT NULL REFERENCES users(id),
    contact_name        VARCHAR(150) NOT NULL,
    contact_phone       VARCHAR(20)  NOT NULL,
    booking_date        DATE         NOT NULL,
    booking_source      VARCHAR(20)  NOT NULL CHECK (booking_source IN ('ONLINE', 'STAFF')),
    total_amount        BIGINT       NOT NULL CHECK (total_amount > 0),
    status              VARCHAR(30)  NOT NULL DEFAULT 'PENDING_PAYMENT'
                        CHECK (status IN (
                            'PENDING_PAYMENT', 'PENDING_VERIFICATION', 'CONFIRMED',
                            'IN_USE', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'NO_SHOW', 'CLOSED'
                        )),
    hold_expires_at     TIMESTAMPTZ  NOT NULL,
    submitted_at        TIMESTAMPTZ  NULL,
    verification_due_at TIMESTAMPTZ  NULL,
    confirmed_at        TIMESTAMPTZ  NULL,
    cancelled_at        TIMESTAMPTZ  NULL,
    cancelled_by        BIGINT       NULL REFERENCES users(id),
    cancel_reason       TEXT         NULL,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 14. booking_details (Chi tiết từng lượt đặt sân; lưu snapshot đơn giá & check-in/out)
CREATE TABLE booking_details (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id    BIGINT      NOT NULL REFERENCES bookings(id),
    court_slot_id BIGINT      NOT NULL REFERENCES court_slots(id),
    incident_id   BIGINT      NULL REFERENCES incidents(id),
    start_at      TIMESTAMPTZ NOT NULL,
    end_at        TIMESTAMPTZ NOT NULL,
    unit_price    BIGINT      NOT NULL CHECK (unit_price > 0),
    status        VARCHAR(30) NOT NULL DEFAULT 'RESERVED'
                  CHECK (status IN (
                      'RESERVED', 'CONFIRMED', 'IN_USE',
                      'COMPLETED', 'NO_SHOW', 'CANCELLED', 'EXPIRED'
                  )),
    check_in_at   TIMESTAMPTZ NULL,
    check_out_at  TIMESTAMPTZ NULL,
    completed_at  TIMESTAMPTZ NULL,
    cancelled_at  TIMESTAMPTZ NULL,
    cancelled_by  BIGINT      NULL REFERENCES users(id),
    cancel_reason TEXT        NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_booking_details_booking_slot UNIQUE (booking_id, court_slot_id),
    CONSTRAINT uq_booking_details_id_slot      UNIQUE (id, court_slot_id),
    CONSTRAINT chk_booking_details_time        CHECK (start_at < end_at),
    CONSTRAINT chk_booking_details_checkout    CHECK (
        check_out_at IS NULL OR (check_in_at IS NOT NULL AND check_out_at >= check_in_at)
    )
);

-- Khóa ngoại ghép đảm bảo current_booking_detail_id trên court_slots thuộc đúng slot đó
ALTER TABLE court_slots
    ADD CONSTRAINT fk_court_slots_current_detail
    FOREIGN KEY (current_booking_detail_id, id)
    REFERENCES booking_details(id, court_slot_id);

-- Partial Unique Index: tối đa 1 chi tiết còn hiệu lực trên mỗi court_slot
CREATE UNIQUE INDEX uq_active_booking_detail_slot
    ON booking_details(court_slot_id)
    WHERE status IN ('RESERVED', 'CONFIRMED', 'IN_USE');

-- ----------------------------------------------------------------------------
-- NHÓM 4: THANH TOÁN & ĐỐI SOÁT
-- ----------------------------------------------------------------------------

-- 15. payment_submissions (Khai báo chuyển khoản của khách/nhân viên - chưa phải tiền thực nhận)
CREATE TABLE payment_submissions (
    id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id           BIGINT       NOT NULL REFERENCES bookings(id),
    submitted_by_user_id BIGINT       NOT NULL REFERENCES users(id),
    claimed_amount       BIGINT       NOT NULL CHECK (claimed_amount > 0),
    bank_reference       VARCHAR(150) NULL,
    evidence_url         TEXT         NULL,
    status               VARCHAR(30)  NOT NULL DEFAULT 'PENDING'
                         CHECK (status IN ('PENDING', 'REVIEWED', 'NEEDS_CORRECTION')),
    review_note          TEXT         NULL,
    reviewed_by          BIGINT       NULL REFERENCES users(id),
    reviewed_at          TIMESTAMPTZ  NULL,
    submitted_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 16. payment_transactions (Tiền thực nhận đã được nhân viên đối chiếu ngân hàng)
CREATE TABLE payment_transactions (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id     BIGINT       NOT NULL REFERENCES bookings(id),
    submission_id  BIGINT       NULL REFERENCES payment_submissions(id),
    bank_reference VARCHAR(150) NOT NULL UNIQUE,
    amount         BIGINT       NOT NULL CHECK (amount > 0),
    received_at    TIMESTAMPTZ  NOT NULL,
    verified_by    BIGINT       NOT NULL REFERENCES users(id),
    note           TEXT         NULL,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 17. payment_reconciliations (Hồ sơ đối soát thiếu, thừa, đến muộn - BR37, BR42-44, BR59)
CREATE TABLE payment_reconciliations (
    id                        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id                BIGINT      NOT NULL REFERENCES bookings(id),
    reconciliation_type       VARCHAR(40) NOT NULL
                              CHECK (reconciliation_type IN (
                                  'UNDERPAID', 'OVERPAID', 'NOT_FOUND',
                                  'LATE_AFTER_EXPIRED', 'LATE_AFTER_CANCELLED', 'LATE_VERIFICATION'
                              )),
    status                    VARCHAR(30) NOT NULL DEFAULT 'OPEN'
                              CHECK (status IN ('OPEN', 'WAITING_TOPUP', 'RESOLVED', 'CLOSED')),
    expected_amount           BIGINT      NOT NULL CHECK (expected_amount >= 0),
    received_amount           BIGINT      NOT NULL CHECK (received_amount >= 0),
    notified_at               TIMESTAMPTZ NULL,
    additional_payment_due_at TIMESTAMPTZ NULL,
    resolution                TEXT        NULL,
    resolved_by               BIGINT      NULL REFERENCES users(id),
    resolved_at               TIMESTAMPTZ NULL,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- NHÓM 5: HOÀN TIỀN
-- ----------------------------------------------------------------------------

-- 18. refund_requests (Nghĩa vụ hoàn tiền, thời hạn 24h kể từ eligible_at - BR32, BR47, BR63)
CREATE TABLE refund_requests (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id          BIGINT       NOT NULL REFERENCES bookings(id),
    refund_type         VARCHAR(40)  NOT NULL
                        CHECK (refund_type IN (
                            'CUSTOMER_CANCEL', 'OVERPAYMENT', 'INCIDENT',
                            'LATE_PAYMENT', 'UNDERPAID_CLOSED', 'LATE_VERIFICATION'
                        )),
    amount              BIGINT       NOT NULL CHECK (amount > 0),
    reason              TEXT         NOT NULL,
    bank_name           VARCHAR(150) NULL,
    bank_account_number VARCHAR(50)  NULL,
    bank_account_holder VARCHAR(150) NULL,
    status              VARCHAR(30)  NOT NULL DEFAULT 'PENDING'
                        CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'REQUIRES_REVIEW')),
    eligible_at         TIMESTAMPTZ  NULL,
    due_at              TIMESTAMPTZ  NULL,
    processed_by        BIGINT       NULL REFERENCES users(id),
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 19. refund_items (Phân bổ khoản hoàn theo lượt đặt sân hoặc giao dịch tiền vào)
CREATE TABLE refund_items (
    id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    refund_request_id      BIGINT      NOT NULL REFERENCES refund_requests(id),
    booking_detail_id      BIGINT      NULL REFERENCES booking_details(id),
    payment_transaction_id BIGINT      NULL REFERENCES payment_transactions(id),
    item_type              VARCHAR(40) NOT NULL
                           CHECK (item_type IN (
                               'BOOKING_DETAIL', 'OVERPAYMENT', 'LATE_PAYMENT', 'PARTIAL_RECEIPT'
                           )),
    amount                 BIGINT      NOT NULL CHECK (amount > 0),
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. refund_transactions (Giao dịch chuyển hoàn thực tế qua ngân hàng)
CREATE TABLE refund_transactions (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    refund_request_id BIGINT       NOT NULL REFERENCES refund_requests(id),
    amount            BIGINT       NOT NULL CHECK (amount > 0),
    bank_reference    VARCHAR(150) NOT NULL UNIQUE,
    processed_by      BIGINT       NOT NULL REFERENCES users(id),
    transferred_at    TIMESTAMPTZ  NOT NULL,
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- NHÓM 6: THÔNG BÁO & NHẬT KÝ THAO TÁC
-- ----------------------------------------------------------------------------

-- 21. notifications (Thông báo trực tiếp trên website - BR40)
CREATE TABLE notifications (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id           BIGINT       NOT NULL REFERENCES users(id),
    booking_id        BIGINT       NULL REFERENCES bookings(id),
    type              VARCHAR(50)  NOT NULL,
    title             VARCHAR(200) NOT NULL,
    content           TEXT         NOT NULL,
    deduplication_key VARCHAR(200) NULL,
    is_read           BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    read_at           TIMESTAMPTZ  NULL
);

CREATE UNIQUE INDEX uq_notifications_user_dedup
    ON notifications(user_id, deduplication_key)
    WHERE deduplication_key IS NOT NULL;

-- 22. audit_logs (Nhật ký các thao tác nhạy cảm - KT03)
CREATE TABLE audit_logs (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_user_id BIGINT       NULL REFERENCES users(id),
    action        VARCHAR(100) NOT NULL,
    entity_type   VARCHAR(100) NOT NULL,
    entity_id     BIGINT       NOT NULL,
    old_data      JSONB        NULL,
    new_data      JSONB        NULL,
    reason        TEXT         NULL,
    request_id    VARCHAR(100) NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- CHỈ MỤC TỐI ƯU TRUY VẤN (INDEXES)
-- ============================================================================

CREATE INDEX idx_user_sessions_user_active       ON user_sessions(user_id, expires_at) WHERE revoked_at IS NULL;
CREATE INDEX idx_password_reset_user             ON password_reset_tokens(user_id, expires_at);
CREATE INDEX idx_price_rules_lookup              ON price_rules(court_id, day_of_week, effective_from) WHERE is_active = TRUE;
CREATE INDEX idx_maintenance_court_time          ON maintenance_schedules(court_id, start_at);
CREATE INDEX idx_incidents_court_status          ON incidents(court_id, status);
CREATE INDEX idx_court_slots_date_court          ON court_slots(slot_date, court_id);
CREATE INDEX idx_bookings_customer_created       ON bookings(customer_id, created_at DESC);
CREATE INDEX idx_bookings_date_status            ON bookings(booking_date, status);
CREATE INDEX idx_bookings_hold_expires           ON bookings(hold_expires_at) WHERE status = 'PENDING_PAYMENT';
CREATE INDEX idx_bookings_verification_due       ON bookings(verification_due_at) WHERE status = 'PENDING_VERIFICATION';
CREATE INDEX idx_booking_details_booking         ON booking_details(booking_id);
CREATE INDEX idx_payment_submissions_status_time ON payment_submissions(status, submitted_at);
CREATE INDEX idx_payment_transactions_booking    ON payment_transactions(booking_id);
CREATE INDEX idx_payment_transactions_received   ON payment_transactions(received_at);
CREATE INDEX idx_payment_reconciliations_booking ON payment_reconciliations(booking_id, status);
CREATE INDEX idx_refund_requests_status_due      ON refund_requests(status, due_at);
CREATE INDEX idx_refund_items_request            ON refund_items(refund_request_id);
CREATE INDEX idx_refund_transactions_transferred ON refund_transactions(transferred_at);
CREATE INDEX idx_notifications_user_read_time    ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_audit_logs_entity_time          ON audit_logs(entity_type, entity_id, created_at DESC);
