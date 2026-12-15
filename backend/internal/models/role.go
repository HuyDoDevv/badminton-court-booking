package models

const (
	RoleCodeCustomer = "CUSTOMER"
	RoleCodeStaff    = "STAFF"
	RoleCodeAdmin    = "ADMIN"
)

type Role struct {
	ID          int64   `gorm:"column:id;primaryKey;autoIncrement"`
	Code        string  `gorm:"column:code;not null"`
	Name        string  `gorm:"column:name;not null"`
	Description *string `gorm:"column:description"`
}

func (Role) TableName() string {
	return "roles"
}
