package config

import (
	"fmt"
	"os"
	"time"

	"badminton-court-booking/backend/internal/utils"

	"github.com/joho/godotenv"
)

type DatabaseConfig struct {
	Host     string
	Port     string
	User     string
	Password string
	DBName   string
	SSLMode  string
	TimeZone string
	URL      string
}

type SessionConfig struct {
	CookieName       string
	CookieSecure     bool
	MaxAgeHours      int
	IdleTimeoutHours int
}

type StorageConfig struct {
	EvidenceDir   string
	MaxSizeMB     int
}

type SeedConfig struct {
	AdminEmail       string
	AdminPassword    string
	StaffEmail       string
	StaffPassword    string
	CustomerEmail    string
	CustomerPassword string
}

type Config struct {
	AppEnv         string
	AppPort        string
	ServerAddress  string
	FrontendOrigin string
	TimeZone       string
	Location       *time.Location
	DB             DatabaseConfig
	Session        SessionConfig
	Storage        StorageConfig
	Seed           SeedConfig
}

// LoadDotEnv loads .env from the current directory or parent project root if present.
func LoadDotEnv() {
	for _, candidate := range []string{".env", "../.env"} {
		if _, err := os.Stat(candidate); err == nil {
			_ = godotenv.Load(candidate)
			return
		}
	}
}

// NewConfig loads and validates all required configuration from environment variables.
func NewConfig() (*Config, error) {
	LoadDotEnv()

	appPort, err := utils.MustGetEnv("APP_PORT")
	if err != nil {
		return nil, err
	}
	tz, err := utils.MustGetEnv("APP_TIMEZONE")
	if err != nil {
		return nil, err
	}
	loc, err := time.LoadLocation(tz)
	if err != nil {
		return nil, fmt.Errorf("failed to load timezone %q: %w", tz, err)
	}
	frontendOrigin, err := utils.MustGetEnv("FRONTEND_ORIGIN")
	if err != nil {
		return nil, err
	}

	dbHost, err := utils.MustGetEnv("POSTGRES_HOST")
	if err != nil {
		return nil, err
	}
	dbPort, err := utils.MustGetEnv("POSTGRES_PORT")
	if err != nil {
		return nil, err
	}
	dbUser, err := utils.MustGetEnv("POSTGRES_USER")
	if err != nil {
		return nil, err
	}
	dbPass, err := utils.MustGetEnv("POSTGRES_PASSWORD")
	if err != nil {
		return nil, err
	}
	dbName, err := utils.MustGetEnv("POSTGRES_DB")
	if err != nil {
		return nil, err
	}

	cookieName, err := utils.MustGetEnv("SESSION_COOKIE_NAME")
	if err != nil {
		return nil, err
	}
	cookieSecure, err := utils.MustGetEnvBool("SESSION_COOKIE_SECURE")
	if err != nil {
		return nil, err
	}
	maxAgeHours, err := utils.MustGetEnvInt("SESSION_MAX_AGE_HOURS")
	if err != nil {
		return nil, err
	}
	idleTimeoutHours, err := utils.MustGetEnvInt("SESSION_IDLE_TIMEOUT_HOURS")
	if err != nil {
		return nil, err
	}

	evidenceDir, err := utils.MustGetEnv("EVIDENCE_STORAGE_DIR")
	if err != nil {
		return nil, err
	}
	evidenceMaxMB, err := utils.MustGetEnvInt("EVIDENCE_MAX_SIZE_MB")
	if err != nil {
		return nil, err
	}

	return &Config{
		AppEnv:         utils.GetEnv("APP_ENV", "development"),
		AppPort:        appPort,
		ServerAddress:  fmt.Sprintf(":%s", appPort),
		FrontendOrigin: frontendOrigin,
		TimeZone:       tz,
		Location:       loc,
		DB: DatabaseConfig{
			Host:     dbHost,
			Port:     dbPort,
			User:     dbUser,
			Password: dbPass,
			DBName:   dbName,
			SSLMode:  utils.GetEnv("POSTGRES_SSLMODE", "disable"),
			TimeZone: tz,
			URL:      utils.GetEnv("DATABASE_URL", ""),
		},
		Session: SessionConfig{
			CookieName:       cookieName,
			CookieSecure:     cookieSecure,
			MaxAgeHours:      maxAgeHours,
			IdleTimeoutHours: idleTimeoutHours,
		},
		Storage: StorageConfig{
			EvidenceDir: evidenceDir,
			MaxSizeMB:   evidenceMaxMB,
		},
		Seed: SeedConfig{
			AdminEmail:       utils.GetEnv("SEED_ADMIN_EMAIL", ""),
			AdminPassword:    utils.GetEnv("SEED_ADMIN_PASSWORD", ""),
			StaffEmail:       utils.GetEnv("SEED_STAFF_EMAIL", ""),
			StaffPassword:    utils.GetEnv("SEED_STAFF_PASSWORD", ""),
			CustomerEmail:    utils.GetEnv("SEED_CUSTOMER_EMAIL", ""),
			CustomerPassword: utils.GetEnv("SEED_CUSTOMER_PASSWORD", ""),
		},
	}, nil
}

// DSN builds the PostgreSQL key-value connection string with timezone.
func (c *Config) DSN() string {
	return fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s TimeZone=%s",
		c.DB.Host, c.DB.Port, c.DB.User, c.DB.Password, c.DB.DBName, c.DB.SSLMode, c.DB.TimeZone,
	)
}
