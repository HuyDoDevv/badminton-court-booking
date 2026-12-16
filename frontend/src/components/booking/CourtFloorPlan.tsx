import {
  COURTS,
  formatDMY,
  formatHM,
  getBookableDays,
  getSlotState,
  WD_LONG,
} from "../../services/bookingService";

interface CourtFloorPlanProps {
  now: Date;
}

export function CourtFloorPlan({ now }: CourtFloorPlanProps) {
  const today = getBookableDays(now, 0)[0];
  const currentHour = Math.min(22, Math.max(5, now.getHours()));

  const courtStates = COURTS.map((court) => {
    const cur = getSlotState(0, today, court, currentHour, now);
    const busy =
      cur.status === "IN_USE" ||
      cur.status === "BOOKED" ||
      (cur.status === "PAST" && court.id % 2 === 0);
    return { court, busy };
  });

  return (
    <div className="rounded-[20px] border border-line bg-white p-4 pb-3.5">
      <div className="flex items-center justify-between px-1 pb-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-court-700">
          <span className="h-[7px] w-[7px] animate-pulse rounded-full bg-court-500" />
          Trực tiếp · {formatHM(now)}
        </span>
        <span className="text-xs text-ink-3">
          {WD_LONG[now.getDay()]}, {formatDMY(now)}
        </span>
      </div>

      <svg
        viewBox="0 0 640 300"
        role="img"
        aria-label="Sơ đồ mặt bằng 5 sân cầu lông"
        className="h-auto w-full"
      >
        <rect x="0" y="0" width="640" height="300" rx="12" fill="#F5F3EC" />
        {courtStates.map(({ court, busy }, idx) => {
          const x = 14 + idx * 124;
          const fill = busy ? "#0E5A45" : "#DCEDE4";
          const line = busy ? "rgba(245,243,236,0.55)" : "#7FB79D";
          const txt = busy ? "#F5F3EC" : "#0A4335";
          return (
            <g key={court.code} transform={`translate(${x},24)`}>
              <rect width="112" height="210" rx="3" fill={fill} />
              <g fill="none" stroke={line} strokeWidth="1.2">
                <rect x="7" y="7" width="98" height="196" />
                <path d="M7 105h98M56 7v70M56 133v70M7 77h98M7 133h98M14 7v196M98 7v196" />
              </g>
              <path
                d="M0 105h112"
                stroke={busy ? "#F5F3EC" : "#0A4335"}
                strokeWidth="2.2"
                strokeDasharray="3 2"
              />
              <text
                x="56"
                y="56"
                textAnchor="middle"
                fontFamily="Barlow Condensed, sans-serif"
                fontWeight="700"
                fontSize="30"
                fill={txt}
              >
                {court.code}
              </text>
              <text
                x="56"
                y="164"
                textAnchor="middle"
                fontFamily="Be Vietnam Pro, sans-serif"
                fontWeight="600"
                fontSize="10.5"
                fill={txt}
                opacity="0.85"
              >
                {busy ? "ĐANG CHƠI" : "TRỐNG"}
              </text>
              {busy && (
                <circle cx="90" cy="20" r="4" fill="#7FD8AE">
                  <animate
                    attributeName="opacity"
                    values="1;0.25;1"
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
            </g>
          );
        })}

        <path d="M14 256h612" stroke="#D3CDBD" />
        <g
          fontFamily="Be Vietnam Pro, sans-serif"
          fontSize="10.5"
          fill="#66726D"
          fontWeight="600"
          letterSpacing="1.2"
        >
          <text x="14" y="282">
            LỐI VÀO · QUẦY LỄ TÂN
          </text>
          <text x="626" y="282" textAnchor="end">
            KHU THAY ĐỒ · WC
          </text>
        </g>
        <rect
          x="290"
          y="268"
          width="60"
          height="22"
          rx="4"
          fill="none"
          stroke="#9AA39F"
          strokeDasharray="3 3"
        />
        <text
          x="320"
          y="283"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="9.5"
          fill="#66726D"
        >
          CỬA
        </text>
      </svg>

      <div className="flex flex-wrap items-center gap-4 px-1 pt-2.5 text-xs text-ink-3">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-court-700" />
          Đang có người chơi
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-[#7FB79D] bg-court-100" />
          Trống khung giờ này
        </span>
        <span className="ml-auto">Thảm PVC 4,5 mm · trần 9 m</span>
      </div>
    </div>
  );
}
