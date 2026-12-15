import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { NotificationItem, UserProfile, UserRole } from "../types/domain";

const MOCK_USERS: Record<UserRole, UserProfile> = {
  CUSTOMER: {
    id: 1,
    full_name: "Trần Minh Anh",
    email: "customer@badminton.local",
    phone: "0903 418 276",
    role: "CUSTOMER",
    status: "ACTIVE",
    created_at: "2026-03-01T08:00:00+07:00",
  },
  STAFF: {
    id: 2,
    full_name: "Nguyễn Thu Hà",
    email: "staff@badminton.local",
    phone: "0901 222 334",
    role: "STAFF",
    status: "ACTIVE",
    created_at: "2026-01-10T08:00:00+07:00",
  },
  ADMIN: {
    id: 3,
    full_name: "Lê Quốc Bảo",
    email: "admin@badminton.local",
    phone: "0901 000 001",
    role: "ADMIN",
    status: "ACTIVE",
    created_at: "2025-12-01T08:00:00+07:00",
  },
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    created_at: "14:19",
    title: "Đơn LV261215-7KQ2 đang được giữ chỗ",
    body: "Bạn còn 15 phút để chuyển khoản 200.000đ và gửi thông tin giao dịch.",
    type: "hold",
    is_read: false,
    link_to: "/bookings/LV261215-7KQ2",
  },
  {
    id: 2,
    created_at: "Hôm qua 22:53",
    title: "Đã nhận thông tin chuyển khoản",
    body: "Đơn LV261214-QP8A gửi ngoài giờ hỗ trợ. Nhân viên sẽ xác minh trước 05:20 sáng 15/12.",
    type: "verify",
    is_read: false,
    link_to: "/bookings/LV261214-QP8A",
  },
  {
    id: 3,
    created_at: "13/12 21:19",
    title: "Đơn LV261217-3MZD đã được xác nhận",
    body: "Thanh toán 270.000đ hợp lệ. Hẹn gặp bạn tại Sân 1 lúc 06:00 Thứ Năm 17/12.",
    type: "ok",
    is_read: true,
    link_to: "/bookings/LV261217-3MZD",
  },
  {
    id: 4,
    created_at: "08/12 10:41",
    title: "Đã hoàn 100.000đ",
    body: "Hoàn tiền cho đơn LV261209-B6TT vào Techcombank ****8801. Mã GD: FT26342110987.",
    type: "refund",
    is_read: true,
    link_to: "/my-bookings",
  },
];

const STORAGE_KEY = "lv_mock_role";

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "full_name" | "phone">>) => void;
  markNotificationRead: (id: number) => void;
  markAllNotificationsRead: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadInitialUser(): UserProfile | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "GUEST") return null;
    if (saved === "CUSTOMER" || saved === "STAFF" || saved === "ADMIN") {
      return MOCK_USERS[saved];
    }
  } catch {
    // ignore storage errors
  }
  return MOCK_USERS.CUSTOMER;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(loadInitialUser);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  const loginAsRole = useCallback((role: UserRole) => {
    setUser(MOCK_USERS[role]);
    try {
      window.localStorage.setItem(STORAGE_KEY, role);
    } catch {
      // ignore
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, "GUEST");
    } catch {
      // ignore
    }
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, "full_name" | "phone">>) => {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    []
  );

  const markNotificationRead = useCallback((id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      notifications,
      unreadCount,
      loginAsRole,
      logout,
      updateProfile,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      user,
      notifications,
      unreadCount,
      loginAsRole,
      logout,
      updateProfile,
      markNotificationRead,
      markAllNotificationsRead,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return "LV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}
