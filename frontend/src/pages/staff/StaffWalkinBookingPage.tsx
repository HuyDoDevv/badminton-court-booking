import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { COURTS, formatMoney, pad2 } from "../../services/bookingService";

const WALKIN_HOURS = [15, 16, 17, 18, 19, 20, 21, 22];

const REGISTERED_CUSTOMERS = [
  { name: "Trần Minh Anh", phone: "0903 418 276", email: "customer@badminton.local" },
  { name: "Phạm Gia Huy", phone: "0912 336 105", email: "huy.pham@gmail.com" },
];

export function StaffWalkinBookingPage() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"walkin" | "member">("walkin");
  const [contactName, setContactName] = useState("Anh Tám — Quận 9");
  const [contactPhone, setContactPhone] = useState("0919 882 401");
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(
    () => new Set(["S4-18", "S4-19"])
  );
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const selectedItems = useMemo(() => {
    return Array.from(selectedKeys)
      .map((key) => {
        const [court_code, hourStr] = key.split("-");
        const hour = Number(hourStr);
        return {
          key,
          court_code,
          hour,
          price: hour >= 17 ? 100000 : 70000,
        };
      })
      .sort((a, b) => a.hour - b.hour || a.court_code.localeCompare(b.court_code));
  }, [selectedKeys]);

  const totalAmount = useMemo(
    () => selectedItems.reduce((sum, x) => sum + x.price, 0),
    [selectedItems]
  );

  const toggleSlot = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErr: { name?: string; phone?: string } = {};
    if (contactName.trim().length < 2) nextErr.name = "Nhập tên liên hệ của khách.";
    if (!/^0\d{9,10}$/.test(contactPhone.replace(/\s+/g, ""))) {
      nextErr.phone = "Nhập số điện thoại Việt Nam hợp lệ.";
    }
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0 || selectedItems.length === 0) return;

    toast(
      "Đã tạo đơn đặt hộ LV261215-WK02",
      `Giữ chỗ 15 phút cho ${contactName.trim()} (${formatMoney(totalAmount)}).`
    );
    navigate("/staff/bookings");
  };

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <Link
          to="/staff/bookings"
          className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-3 hover:text-ink"
        >
          <Icon name="arrowL" size="sm" />
          Danh sách đơn
        </Link>
        <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
          Đặt sân hộ khách
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          Hỗ trợ khách đã có tài khoản hoặc khách vãng lai chưa đăng ký (
          <span className="font-mono">booking_source = STAFF</span> — BR24).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_350px]"
      >
        <div className="min-w-0 space-y-4">
          {/* Step 1: Customer info */}
          <div className="rounded-[14px] border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
              <h2 className="text-[15px] font-semibold">1. Thông tin khách hàng</h2>
              <div className="inline-flex rounded-[10px] bg-paper-2 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode("walkin");
                    setContactName("Anh Tám — Quận 9");
                    setContactPhone("0919 882 401");
                  }}
                  className={`h-7 rounded-[7px] px-3 transition-colors cursor-pointer ${
                    mode === "walkin" ? "bg-white text-ink shadow-xs" : "text-ink-3"
                  }`}
                >
                  Khách vãng lai
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("member");
                    setContactName(REGISTERED_CUSTOMERS[0].name);
                    setContactPhone(REGISTERED_CUSTOMERS[0].phone);
                  }}
                  className={`h-7 rounded-[7px] px-3 transition-colors cursor-pointer ${
                    mode === "member" ? "bg-white text-ink shadow-xs" : "text-ink-3"
                  }`}
                >
                  Tìm tài khoản
                </button>
              </div>
            </div>

            <div className="space-y-3.5 p-5">
              {mode === "member" && (
                <div className="flex flex-wrap gap-2">
                  {REGISTERED_CUSTOMERS.map((c) => (
                    <button
                      key={c.phone}
                      type="button"
                      onClick={() => {
                        setContactName(c.name);
                        setContactPhone(c.phone);
                      }}
                      className="rounded-lg border border-line-2 bg-paper px-3 py-1.5 text-left text-xs hover:border-court-600 cursor-pointer"
                    >
                      <b className="text-ink">{c.name}</b> ·{" "}
                      <span className="tabular-nums text-ink-3">{c.phone}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[13px]">
                    <label htmlFor="wk-name" className="font-semibold text-ink-2">
                      Tên liên hệ
                    </label>
                    <span className="text-xs text-ink-4">bắt buộc</span>
                  </div>
                  <input
                    id="wk-name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                      errors.name ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs font-medium text-[#B0233F]">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[13px]">
                    <label htmlFor="wk-phone" className="font-semibold text-ink-2">
                      Số điện thoại
                    </label>
                    <span className="text-xs text-ink-4">bắt buộc</span>
                  </div>
                  <input
                    id="wk-phone"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm tabular-nums focus:border-court-600 focus:outline-none ${
                      errors.phone ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-xs font-medium text-[#B0233F]">{errors.phone}</p>
                  )}
                </div>
              </div>

              {mode === "walkin" && (
                <div className="flex gap-2.5 rounded-[10px] border border-line bg-paper px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">
                  <Icon name="info" size="sm" className="mt-0.5 shrink-0" />
                  <div>
                    Khách vãng lai có <span className="font-mono">customer_id = NULL</span>.
                    Nếu phát sinh hoàn tiền sau này, Staff xác minh qua SĐT trên để nhập
                    STK nhận hoàn (BR63).
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Compact CourtGrid */}
          <div className="overflow-hidden rounded-[14px] border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
              <h2 className="text-[15px] font-semibold">
                2. Chọn khung giờ hôm nay (15:00 – 23:00)
              </h2>
              <span className="text-xs text-ink-3">Click ô trống để chọn nhiều lượt</span>
            </div>

            <div className="overflow-x-auto p-5">
              <div className="grid min-w-[540px] grid-cols-[50px_repeat(8,minmax(56px,1fr))] items-center gap-1.5">
                <div />
                {WALKIN_HOURS.map((h) => (
                  <div
                    key={h}
                    className="font-display-num pb-1 text-center text-sm font-semibold text-ink-3"
                  >
                    {pad2(h)}:00
                  </div>
                ))}

                {COURTS.map((court) => (
                  <div key={court.code} className="contents">
                    <div className="font-display text-xl font-bold text-ink">
                      {court.code}
                    </div>
                    {WALKIN_HOURS.map((h) => {
                      const key = `${court.code}-${h}`;
                      const busy = (court.id + h) % 3 === 0;
                      const isOn = selectedKeys.has(key);
                      const pr = h >= 17 ? "100k" : "70k";
                      return busy ? (
                        <div
                          key={key}
                          className="hatch-slate flex h-11 cursor-not-allowed items-center justify-center rounded-[6px] border border-line text-[11px] font-semibold text-ink-4"
                        >
                          Đã đặt
                        </div>
                      ) : (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleSlot(key)}
                          className={`flex h-11 items-center justify-center rounded-[6px] border text-xs font-semibold transition-colors cursor-pointer ${
                            isOn
                              ? "border-court-700 bg-court-700 text-white"
                              : "border-line bg-white text-ink hover:border-court-600 hover:bg-court-50"
                          }`}
                        >
                          {pr}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary ticket */}
        <div className="rounded-[14px] border border-line bg-white xl:sticky xl:top-[84px]">
          <div className="px-5 pt-4.5 pb-3.5">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-ink-3 uppercase">
              Đơn đặt hộ
            </span>
            <div className="font-display mt-1 text-[26px] leading-none font-semibold uppercase">
              Hôm nay · {mode === "walkin" ? "Vãng lai" : "Thành viên"}
            </div>
          </div>

          <div className="max-h-[260px] space-y-1 overflow-y-auto px-5 pb-3.5">
            {selectedItems.length === 0 ? (
              <p className="py-3 text-xs text-ink-3">Chưa chọn khung giờ nào.</p>
            ) : (
              selectedItems.map((item) => (
                <div
                  key={item.key}
                  className="grid grid-cols-[40px_1fr_auto] items-center gap-2.5 border-b border-dashed border-line py-2 last:border-b-0"
                >
                  <span className="font-display grid h-10 w-10 place-items-center rounded-lg bg-court-700 text-lg font-bold text-white">
                    {item.court_code}
                  </span>
                  <div>
                    <div className="font-display-num text-lg leading-tight font-semibold">
                      {pad2(item.hour)}:00 – {pad2(item.hour + 1)}:00
                    </div>
                    <div className="text-[11px] text-ink-3">
                      Sân {item.court_code.slice(1)}
                    </div>
                  </div>
                  <span className="text-[13px] font-semibold tabular-nums">
                    {formatMoney(item.price)}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="ticket-cut" />

          <div className="flex items-end justify-between px-5 py-4">
            <div>
              <div className="text-xs text-ink-3">
                {selectedItems.length} lượt · {selectedItems.length} giờ
              </div>
              <div className="text-xs text-ink-4">Giữ chỗ 15p để chuyển khoản</div>
            </div>
            <div className="font-display-num text-[36px] leading-none font-semibold">
              {totalAmount.toLocaleString("vi-VN").replace(/,/g, ".")}
              <small className="ml-0.5 text-base font-medium text-ink-3">đ</small>
            </div>
          </div>

          <div className="px-5 pb-5">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              block
              disabled={selectedItems.length === 0}
            >
              Tạo đơn đặt hộ
              <Icon name="arrowR" size="sm" />
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
