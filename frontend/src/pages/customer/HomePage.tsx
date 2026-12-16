import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CourtFloorPlan } from "../../components/booking/CourtFloorPlan";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import {
  countFreeSlots,
  formatDM,
  formatK,
  getBookableDays,
  getNextFreeSlots,
  pad2,
} from "../../services/bookingService";

const FLOW_STEPS = [
  {
    when: "T+0",
    title: "Chọn ô trên lưới",
    desc: "Chọn một hoặc nhiều ô trống, có thể khác sân, trong cùng một ngày.",
    active: true,
  },
  {
    when: "≤ 15 phút",
    title: "Chuyển khoản",
    desc: "Sân được giữ riêng cho bạn 15 phút. Gửi mã giao dịch và ảnh biên lai.",
    active: true,
  },
  {
    when: "≤ 30 phút*",
    title: "Nhân viên xác minh",
    desc: "Đối chiếu với sao kê. Đủ tiền là đơn tự chuyển sang Đã xác nhận.",
    active: false,
  },
  {
    when: "Đến giờ",
    title: "Nhận sân",
    desc: "Đọc mã đơn hoặc số điện thoại ở quầy. Đến muộn vẫn dùng phần giờ còn lại.",
    active: false,
  },
  {
    when: "Hết lượt",
    title: "Hoàn thành",
    desc: "Nhân viên ghi nhận ra sân. Lịch sử luôn có trong mục Đơn của tôi.",
    active: false,
  },
];

const POLICIES = [
  {
    no: "01",
    title: "Hủy trước 2 giờ, hoàn 100%",
    desc: "Tính đến lượt sớm nhất còn hiệu lực trong đơn. Hủy toàn bộ đơn, không hủy lẻ từng lượt.",
  },
  {
    no: "02",
    title: "Hoàn tiền trong 24 giờ",
    desc: "Kể từ khi yêu cầu hợp lệ và bạn đã cung cấp đủ số tài khoản nhận.",
  },
  {
    no: "03",
    title: "Chưa chuyển tiền? Hủy ngay",
    desc: "Đơn đang giữ chỗ có thể hủy bất kỳ lúc nào nếu bạn chưa chuyển khoản.",
  },
  {
    no: "04",
    title: "Không đến, không hoàn",
    desc: "Lượt được ghi Vắng mặt sau khi hết giờ chơi mà bạn không nhận sân.",
  },
  {
    no: "05",
    title: "Sân gặp sự cố, hoàn 100%",
    desc: "Kể cả khi đang chơi dở. Chủ sân hủy riêng lượt bị ảnh hưởng, các lượt khác giữ nguyên.",
  },
  {
    no: "06",
    title: "Chuyển thiếu được bổ sung",
    desc: "Trong 30 phút kể từ khi được báo, nhưng không quá giờ bắt đầu chơi.",
  },
];

export function HomePage() {
  const now = useMemo(() => new Date(), []);
  const days = useMemo(() => getBookableDays(now), [now]);
  const todayFree = useMemo(() => countFreeSlots(0, days[0], now), [days, now]);
  const nextFree = useMemo(() => getNextFreeSlots(4, now), [now]);

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-7">
      {/* Hero */}
      <section className="grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-14">
        <div>
          <span className="eyebrow">Sân cầu lông · Thủ Đức · Một cơ sở, năm sân</span>
          <h1 className="font-display mt-4 mb-5 text-[clamp(52px,6.4vw,88px)] leading-[0.9] font-semibold tracking-[-0.015em] uppercase">
            Chọn giờ.
            <br />
            Chuyển khoản.
            <br />
            <em className="relative z-0 whitespace-nowrap not-italic text-court-700 after:absolute after:right-0 after:bottom-[0.06em] after:left-0 after:-z-10 after:h-[0.08em] after:bg-cork-200">
              Ra sân.
            </em>
          </h1>
          <p className="max-w-[470px] text-[16.5px] leading-relaxed text-ink-2">
            Xem lịch trống của cả 5 sân theo thời gian thực, giữ chỗ 15 phút trong lúc
            bạn chuyển khoản. Không cần gọi điện, không lo trùng lịch.
          </p>

          <div className="my-7 flex flex-wrap gap-2.5">
            <Link to="/booking">
              <Button variant="primary" size="lg">
                Xem lịch trống hôm nay
                <Icon name="arrowR" />
              </Button>
            </Link>
            <a href="#price">
              <Button variant="secondary" size="lg">
                Bảng giá
              </Button>
            </a>
          </div>

          <div className="border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">Giờ trống gần nhất</span>
              <span className="text-ink-3">
                {todayFree.total} lượt trống hôm nay · {todayFree.peak} lượt sau 17:00
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {nextFree.map((slot) => (
                <Link
                  key={`${slot.day_index}-${slot.court.code}-${slot.hour}`}
                  to={`/booking?d=${slot.day_index}&pick=${slot.court.code}-${slot.hour}`}
                  className="inline-flex h-10 items-center gap-2.5 rounded-[10px] border border-line-2 bg-white px-3 text-[13px] transition-all hover:-translate-y-px hover:border-court-600"
                >
                  <span className="font-display-num text-[19px] font-semibold">
                    {pad2(slot.hour)}:00
                  </span>
                  <span className="font-semibold text-ink-2">{slot.court.code}</span>
                  <span className="text-xs text-ink-3">
                    {slot.day_index === 0 ? "Hôm nay" : "Ngày mai"} ·{" "}
                    {formatK(slot.price)}
                  </span>
                  <Icon name="arrowR" size="sm" className="text-court-600" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <CourtFloorPlan now={now} />
      </section>

      {/* Priceboard */}
      <section id="price" className="pt-12 pb-2">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_1fr] lg:gap-12">
          <div>
            <span className="eyebrow">Bảng giá</span>
            <h2 className="mt-2.5 text-[28px] leading-tight font-bold tracking-[-0.02em]">
              Một giá cho cả 5 sân. Tính theo giờ.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-3">
              Mỗi lượt 60 phút. Giá được chốt ngay lúc bạn tạo đơn, bảng giá đổi sau đó
              không ảnh hưởng đến đơn của bạn.
            </p>
          </div>

          <div>
            <div className="grid grid-cols-[1.1fr_1fr_1fr] overflow-hidden rounded-[20px] bg-ink text-paper">
              <div className="border-r border-b border-white/8 px-4 py-3.5 text-[11px] font-semibold tracking-[0.14em] text-paper/55 uppercase sm:px-6">
                Khung giờ
              </div>
              <div className="border-r border-b border-white/8 px-4 py-3.5 text-[11px] font-semibold tracking-[0.14em] text-paper/55 uppercase sm:px-6">
                Thứ 2 – Thứ 6
              </div>
              <div className="border-b border-white/8 px-4 py-3.5 text-[11px] font-semibold tracking-[0.14em] text-paper/55 uppercase sm:px-6">
                Thứ 7 · Chủ nhật
              </div>

              <div className="border-r border-b border-white/8 px-4 py-5 sm:px-6">
                <div className="font-display-num text-2xl leading-none font-semibold sm:text-[30px]">
                  05:00 – 17:00
                </div>
                <div className="mt-2 text-xs text-paper/55">Sáng sớm, trưa, chiều</div>
              </div>
              <div className="border-r border-b border-white/8 px-4 py-5 sm:px-6">
                <div className="font-display-num text-4xl leading-none font-semibold sm:text-[54px]">
                  70
                  <sup className="ml-0.5 text-lg font-medium text-paper/60">k</sup>
                </div>
              </div>
              <div className="border-b border-white/8 px-4 py-5 sm:px-6">
                <div className="font-display-num text-4xl leading-none font-semibold sm:text-[54px]">
                  100
                  <sup className="ml-0.5 text-lg font-medium text-paper/60">k</sup>
                </div>
              </div>

              <div className="border-r border-white/8 px-4 py-5 sm:px-6">
                <div className="font-display-num text-2xl leading-none font-semibold text-cork-200 sm:text-[30px]">
                  17:00 – 23:00
                </div>
                <div className="mt-2 text-xs text-paper/55">Giờ cao điểm</div>
              </div>
              <div className="border-r border-white/8 px-4 py-5 sm:px-6">
                <div className="font-display-num text-4xl leading-none font-semibold text-cork-200 sm:text-[54px]">
                  100
                  <sup className="ml-0.5 text-lg font-medium text-paper/60">k</sup>
                </div>
              </div>
              <div className="px-4 py-5 sm:px-6">
                <div className="font-display-num text-4xl leading-none font-semibold text-cork-200 sm:text-[54px]">
                  120
                  <sup className="ml-0.5 text-lg font-medium text-paper/60">k</sup>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-[13px] text-ink-3 sm:grid-cols-3">
              <div>
                <b className="mb-0.5 block font-semibold text-ink">
                  Thanh toán trước 100%
                </b>
                Chuyển khoản ngân hàng, nhân viên xác minh thủ công.
              </div>
              <div>
                <b className="mb-0.5 block font-semibold text-ink">
                  Đặt trước 60 phút – 14 ngày
                </b>
                Từ hôm nay đến hết ngày {formatDM(days[days.length - 1])}.
              </div>
              <div>
                <b className="mb-0.5 block font-semibold text-ink">
                  Nhiều sân, nhiều giờ
                </b>
                Gộp trong một đơn, miễn là cùng một ngày.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Flow */}
      <section className="pt-14 pb-2">
        <div className="mb-7 grid grid-cols-1 items-end gap-4 lg:grid-cols-[300px_1fr] lg:gap-12">
          <div>
            <span className="eyebrow">Một đơn đặt sân diễn ra thế nào</span>
            <h2 className="mt-2.5 text-[28px] leading-tight font-bold tracking-[-0.02em]">
              Từ lúc chọn giờ đến lúc ra về
            </h2>
          </div>
          <p className="max-w-[560px] text-sm text-ink-3">
            Chúng tôi thanh toán bằng chuyển khoản nên có thêm một bước xác minh. Đây là
            mốc thời gian chính xác để bạn không phải đoán.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 border-l border-ink pl-5 md:grid-cols-5 md:gap-0 md:border-t md:border-l-0 md:pl-0">
          {FLOW_STEPS.map((step) => (
            <div key={step.when} className="relative md:pt-4 md:pr-5">
              <span
                className={`absolute top-1 -left-[25px] h-2.5 w-2.5 rounded-full border-[1.5px] md:-top-[5.5px] md:left-0 ${
                  step.active
                    ? "border-court-700 bg-court-700"
                    : "border-ink bg-paper"
                }`}
              />
              <div className="font-mono text-[11.5px] font-semibold text-court-700">
                {step.when}
              </div>
              <h3 className="mt-1.5 text-[15px] font-semibold text-ink">
                {step.title}
              </h3>
              <p className="mt-1.5 max-w-[220px] text-[13px] leading-relaxed text-ink-3">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs text-ink-3">
          * Mục tiêu 30 phút áp dụng trong giờ hỗ trợ 05:00–23:00. Gửi lúc 23:30 sẽ được
          xác minh trước 05:30 sáng hôm sau.
        </p>
      </section>

      {/* Policies */}
      <section className="pt-14 pb-4">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_1fr] lg:gap-12">
          <div>
            <span className="eyebrow">Chính sách</span>
            <h2 className="mt-2.5 text-[28px] leading-tight font-bold tracking-[-0.02em]">
              Nói trước để không ai bất ngờ
            </h2>
          </div>
          <ol className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
            {POLICIES.map((p) => (
              <li
                key={p.no}
                className="grid grid-cols-[40px_1fr] gap-2 border-b border-line py-4"
              >
                <span className="font-display-num text-[22px] leading-tight font-semibold text-ink-4">
                  {p.no}
                </span>
                <div>
                  <b className="mb-1 block text-sm font-semibold text-ink">{p.title}</b>
                  <span className="text-[13px] leading-relaxed text-ink-3">{p.desc}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
