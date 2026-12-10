import React from "react";
import type { AppLanguage, FloorMode } from "../game/shrineTypes";

interface DefeatVisualCardProps {
  isTimeout: boolean;
  caughtBy: string | null;
  floorMode: FloorMode;
  language: AppLanguage;
  sealsBroken: number;
  sealsTotal: number;
  greedChestsOpened: number;
  greedChestsTotal: number;
  talismans: number;
  fuel01: number;
}

type DefeatKind =
  | "timeout"
  | "blind_oni"
  | "shrine_witch"
  | "shadow_stalker"
  | "collapse_void"
  | "boss";

function resolveDefeatKind(isTimeout: boolean, caughtBy: string | null): DefeatKind {
  if (isTimeout) return "timeout";
  if (caughtBy === "blind_oni") return "blind_oni";
  if (caughtBy === "shrine_witch") return "shrine_witch";
  if (caughtBy === "weeping_shadow" || caughtBy === "shadow_stalker") return "shadow_stalker";
  if (caughtBy === "collapse_void") return "collapse_void";
  return "boss";
}

export const DefeatVisualCard: React.FC<DefeatVisualCardProps> = ({
  isTimeout,
  caughtBy,
  floorMode,
  language,
  sealsBroken,
  sealsTotal,
  greedChestsOpened,
  greedChestsTotal,
  talismans,
  fuel01,
}) => {
  const kind = resolveDefeatKind(isTimeout, caughtBy);

  const copyMap: Record<
    DefeatKind,
    {
      headline: Record<AppLanguage, string>;
      why: Record<AppLanguage, string>;
      counter: Record<AppLanguage, string>;
      badgeHex: string;
    }
  > = {
    blind_oni: {
      badgeHex: "#f43f5e",
      headline: {
        vi: "BỊ QUỶ MÙ ONI NGHE TIẾNG & CHÉM GỤC",
        en: "DETECTED BY BLIND ONI SOUND",
        ja: "盲目の鬼に足音を察知された",
      },
      why: {
        vi: "Quỷ Mù săn theo tiếng bước chạy / chiến đấu gần. Bạn vừa hết Bùa Hộ Thân (0 ✦) nên trúng đòn hạ gục.",
        en: "Blind Oni hunts footsteps & combat noise. With 0 Talismans left, its strike was fatal.",
        ja: "鬼は足音に反応します。護符が0枚だったため一撃で倒れました。",
      },
      counter: {
        vi: "Giữ [Space] Nín Thở để ẩn tiếng, ném Chuông [Q] dụ nó đi, hoặc Lướt [C] + Đánh [Click/J] hạ gục trước!",
        en: "Hold [Space] Hide to silence steps, ring Bell [Q] to lure it, or Dash [C] & Attack [Click/J]!",
        ja: "[Space]潜伏で音を消すか、[Q]鈴で誘導、または[C]疾走＋攻撃で撃破しよう！",
      },
    },
    shrine_witch: {
      badgeHex: "#c084fc",
      headline: {
        vi: "PHÙ THỦY HẮC ÁM NGUYỀN & KẾT LIỄU",
        en: "CURSED & SLAIN BY SHRINE WITCH",
        ja: "闇の巫女の呪いに倒れた",
      },
      why: {
        vi: "Phù Thủy dập tắt đèn pin khiến bạn mất tầm nhìn và áp sát đánh trúng khi bạn còn 0 Bùa Hộ Thân.",
        en: "The Witch extinguished your lantern beam and closed in while you had 0 Talismans.",
        ja: "巫女に灯りを封印され、護符0枚の状態で接近戦を仕掛けられました。",
      },
      counter: {
        vi: "Bấm [Z] Lửa Rồng hoặc [R] Hợp Kích để giải nguyền đèn ngay, rồi tung đòn tầm xa hạ gục!",
        en: "Press [Z] Spirit Flare or [R] Wyrm Ult to cleanse the curse immediately and strike back!",
        ja: "[Z]龍炎光または[R]奥義で即座に呪いを解き、遠距離から反撃しよう！",
      },
    },
    shadow_stalker: {
      badgeHex: "#38bdf8",
      headline: {
        vi: "QUAY LƯNG ĐỂ BÓNG MA ĐUỔI LƯNG ĐÁNH LÉN",
        en: "AMBUSHED FROM BEHIND BY SHADOW",
        ja: "背後から影の妖魔に急襲された",
      },
      why: {
        vi: "Bóng Ma sẽ đứng hình nếu bị rọi đèn trực diện, nhưng khi bạn quay lưng lại nó tăng tốc lao tới sau gáy!",
        en: "Shadows freeze inside your flashlight cone, but sprint straight at you the moment you turn away!",
        ja: "影は光を当てると静止しますが、背を向けた瞬間に猛スピードで襲ってきます！",
      },
      counter: {
        vi: "Quay mặt rọi đèn thẳng vào Bóng Ma để đóng băng nó, hoặc xoay người Lướt [C] & Đánh [Click/J] tiêu diệt!",
        en: "Face Shadows with your beam to freeze them in place, or Dash [C] & Attack [Click/J] to shatter them!",
        ja: "ライトを正面に当てて動きを止めるか、振り向いて攻撃で撃破しよう！",
      },
    },
    collapse_void: {
      badgeHex: "#ef4444",
      headline: {
        vi: "VỰC ĐỎ SẬP TƯỜNG ĐÃ NUỐT CHỬNG",
        en: "SWALLOWED BY COLLAPSING VOID",
        ja: "迫り来る紅の崩壊に飲まれた",
      },
      why: {
        vi: "Ở Tầng Rượt Đuổi 35s, bức tường vực đỏ sập từ phía Nam đã đuổi kịp vị trí của bạn khi không còn Bùa.",
        en: "During the 35s Collapse Chase, the crimson void wall sweeping North caught up to you.",
        ja: "35秒崩壊チェイスで南から迫る崩壊壁に追いつかれました。",
      },
      counter: {
        vi: "Chạy thẳng lên hướng Bắc về Cổng Torii, dùng Lướt [C] liên tục & Phá Tường [B] mở đường tắt!",
        en: "Sprint straight North toward the Torii Gate, spam Dash [C] & Breach Walls [B] for shortcuts!",
        ja: "迷わず北の鳥居へ走り、[C]疾走と[B]破壁で最短ルートを切り開こう！",
      },
    },
    timeout: {
      badgeHex: "#f59e0b",
      headline: {
        vi: "HẾT THỜI GIAN MÊ CUNG (00:00)",
        en: "SHRINE TIMER REACHED 00:00",
        ja: "迷宮の制限時間が 00:00 に到達",
      },
      why: {
        vi: "Đồng hồ đã đếm hết trước khi bạn kịp chạm vào Cổng Torii Xanh để thoát tầng.",
        en: "The countdown expired before you stepped through the unlocked Emerald Torii Gate.",
        ja: "緑の鳥居に辿り着く前にカウントダウンが終了しました。",
      },
      counter: {
        vi: "Theo mũi tên la bàn 🟢 ở đầu màn hình, dùng Lướt [C] & Phá Tường [B] đi thẳng tới Phong Ấn & Cổng!",
        en: "Follow the green compass arrow at top-center, and use Dash [C] + Wall Breach [B] to move faster!",
        ja: "画面上部の緑コンパスに従い、[C]疾走や[B]破壁で移動時間を短縮しよう！",
      },
    },
    boss: {
      badgeHex: "#fb7185",
      headline: {
        vi: `TRÚNG VÒNG ĐỎ CẢNH BÁO (${caughtBy ?? "BOSS 3D"})`,
        en: `HIT BY BOSS DANGER TELEGRAPH (${caughtBy ?? "3D BOSS"})`,
        ja: `ボス赤予兆範囲に直撃 (${caughtBy ?? "3D BOSS"})`,
      },
      why: {
        vi: "Bạn đứng bên trong Vòng Đỏ cảnh báo dưới mặt đất khi chiêu Boss phát nổ và đã hết Bùa Hộ Thân (0 ✦).",
        en: "You stood inside the crimson ground telegraph ring as the Boss attack detonated with 0 Talismans.",
        ja: "足元の赤予兆範囲内に留まったままボスの大技を受け、護符も0枚でした。",
      },
      counter: {
        vi: "Thấy Vòng Đỏ dưới chân hãy Lướt [C] né ngay ra ngoài, sau đó dồn đòn phá Thanh Giáp Trắng gây 2× sát thương!",
        en: "Dash [C] out of red ground rings immediately, then break the White Armor Bar for 2× Stagger damage!",
        ja: "赤予兆が見えたら即座に[C]疾走で回避し、白装甲を割って2倍ダメージを与えよう！",
      },
    },
  };

  const info = copyMap[kind];

  return (
    <div className="eadf-card overflow-hidden border border-rose-500/45 bg-[#080b13]">
      {/* Animated Cause-of-Defeat Visual Diagram */}
      <div className="relative h-36 w-full overflow-hidden border-b border-amber-500/20 bg-gradient-to-b from-[#130812] via-[#0a0d18] to-[#070910] sm:h-40">
        <svg
          viewBox="0 0 420 150"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="defeat-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={info.badgeHex} stopOpacity="0.35" />
              <stop offset="100%" stopColor="#070910" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="beam-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="420" height="150" fill="url(#defeat-glow)" />
          {/* Subtle floor grid lines */}
          <path
            d="M 20 125 L 400 125 M 60 112 L 360 112"
            stroke="#334155"
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {kind === "blind_oni" && (
            <g>
              {/* Expanding Crimson Sound Waves from Player Footsteps */}
              <circle cx="115" cy="94" r="22" fill="none" stroke="#f43f5e" strokeWidth="2" className="eadf-anim-ripple" />
              <circle cx="115" cy="94" r="34" fill="none" stroke="#fb7185" strokeWidth="1.2" strokeDasharray="4 4" className="eadf-anim-ripple" />
              {/* Samurai Player */}
              <circle cx="115" cy="84" r="11" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
              <path d="M 99 78 L 131 78 L 115 68 Z" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="115" y="136" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="800">
                {language === "vi" ? "TIẾNG CHẠY / ĐÒN" : "SOUND NOISE"}
              </text>

              {/* Dashed sound detection path */}
              <path d="M 145 84 L 270 84" stroke="#f43f5e" strokeWidth="2" strokeDasharray="6 4" />

              {/* Lunging Blind Oni */}
              <g className="eadf-anim-lunge">
                <circle cx="305" cy="82" r="21" fill="#881337" stroke="#fb7185" strokeWidth="2.2" />
                <path d="M 290 65 L 284 46 L 298 61 M 320 65 L 326 46 L 312 61" fill="#fef3c7" />
                <path d="M 295 80 L 302 83 M 315 80 L 308 83" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 255 62 L 285 96 M 285 62 L 255 96" stroke="#fb7185" strokeWidth="3.2" strokeLinecap="round" className="eadf-anim-slash" />
              </g>
              <text x="305" y="136" textAnchor="middle" fill="#fecdd3" fontSize="10" fontWeight="800">
                BLIND ONI
              </text>
            </g>
          )}

          {kind === "shrine_witch" && (
            <g>
              {/* Rotating Curse Seal Ring */}
              <g className="eadf-anim-spin">
                <circle cx="210" cy="74" r="46" fill="none" stroke="#c084fc" strokeWidth="1.8" strokeDasharray="7 5" />
                <polygon points="210,32 246,96 174,96" fill="none" stroke="#a855f7" strokeWidth="1.5" />
              </g>
              {/* Extinguished Lantern Player */}
              <circle cx="130" cy="86" r="12" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
              <line x1="146" y1="74" x2="174" y2="96" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
              <line x1="174" y1="74" x2="146" y2="96" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
              <text x="130" y="134" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="800">
                {language === "vi" ? "ĐÈN TẮT" : "CURSED"}
              </text>
              {/* Shrine Witch */}
              <g className="eadf-anim-lunge">
                <path d="M 295 54 L 325 104 L 265 104 Z" fill="#4c1d95" stroke="#c084fc" strokeWidth="2" />
                <circle cx="288" cy="76" r="3" fill="#e879f9" />
                <circle cx="302" cy="76" r="3" fill="#e879f9" />
              </g>
              <text x="295" y="134" textAnchor="middle" fill="#e9d5ff" fontSize="10" fontWeight="800">
                SHRINE WITCH
              </text>
            </g>
          )}

          {kind === "shadow_stalker" && (
            <g>
              {/* Samurai Looking RIGHT (away from Shadow!) */}
              <polygon points="245,84 365,48 365,120" fill="url(#beam-grad)" />
              <circle cx="245" cy="84" r="12" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
              <path d="M 255 84 L 278 84" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
              <text x="290" y="136" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="800">
                {language === "vi" ? "ĐANG QUAY MẶT ĐI →" : "LOOKING AWAY →"}
              </text>

              {/* Shadow Stalker Lunging from Behind (Left -> Right) */}
              <g className="eadf-anim-lunge">
                <path d="M 105 98 C 105 56 155 56 155 98 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
                <circle cx="136" cy="76" r="3.2" fill="#f43f5e" />
                <circle cx="146" cy="76" r="3.2" fill="#f43f5e" />
                <path d="M 162 84 L 214 84" stroke="#f43f5e" strokeWidth="3.5" strokeLinecap="round" className="eadf-anim-slash" />
              </g>
              <text x="132" y="136" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="800">
                {language === "vi" ? "BÓNG MA LAO TỚI!" : "SHADOW LUNGES!"}
              </text>
            </g>
          )}

          {kind === "collapse_void" && (
            <g>
              {/* Sweeping Crimson Collapse Wall */}
              <g className="eadf-anim-sweep">
                <rect x="65" y="90" width="290" height="46" rx="6" fill="#991b1b" fillOpacity="0.88" stroke="#f87171" strokeWidth="2" />
                <text x="210" y="117" textAnchor="middle" fill="#fee2e2" fontSize="11" fontWeight="900">
                  ▲ {language === "vi" ? "VỰC SẬP ĐANG DÂNG LÊN" : "COLLAPSE SWEEPING NORTH"} ▲
                </text>
              </g>
              {/* Green Safe Torii above */}
              <path d="M 185 24 L 235 24 M 192 31 L 228 31 M 197 24 L 197 50 M 223 24 L 223 50" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
              {/* Trapped Player */}
              <circle cx="210" cy="76" r="11" fill="#fbbf24" stroke="#fef3c7" strokeWidth="2" />
            </g>
          )}

          {kind === "timeout" && (
            <g>
              {/* Shattered Hourglass */}
              <g className="eadf-anim-slash">
                <path d="M 185 32 L 235 32 L 210 74 L 235 116 L 185 116 L 210 74 Z" fill="#451a03" fillOpacity="0.8" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" />
                <text x="210" y="79" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="900">
                  00:00
                </text>
              </g>
              <text x="210" y="138" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="800">
                {language === "vi" ? "CHƯA KỊP VÀO CỔNG TORII" : "MISSED TORII EXTRACTION"}
              </text>
            </g>
          )}

          {kind === "boss" && (
            <g>
              {/* Expanding Red Ground Warning Ring */}
              <ellipse cx="210" cy="100" rx="74" ry="22" fill="#dc2626" fillOpacity="0.32" stroke="#f43f5e" strokeWidth="2.5" className="eadf-anim-ripple" />
              <ellipse cx="210" cy="100" rx="52" ry="15" fill="none" stroke="#fca5a5" strokeWidth="1.5" strokeDasharray="5 4" />
              {/* Player inside Danger Circle */}
              <circle cx="210" cy="96" r="11" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
              {/* Boss Towering Overhead */}
              <g className="eadf-anim-slash">
                <circle cx="210" cy="46" r="22" fill="#7f1d1d" stroke="#fb7185" strokeWidth="2.2" />
                <path d="M 193 28 L 186 12 L 202 24 M 227 28 L 234 12 L 218 24" fill="#fef3c7" />
                <path d="M 210 68 L 210 92" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" />
              </g>
              <text x="210" y="138" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="800">
                {language === "vi" ? "VÒNG ĐỎ NGUY HIỂM — LƯỚT [C] ĐỂ NÉ!" : "DANGER RING — DASH [C] OUT!"}
              </text>
            </g>
          )}
        </svg>

        {/* Top Corner Cause Tag */}
        <div
          className="absolute left-3 top-2.5 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow"
          style={{ backgroundColor: `${info.badgeHex}cc`, borderRadius: 4 }}
        >
          {language === "vi" ? "PHÂN TÍCH THẤT BẠI" : language === "ja" ? "敗因分析" : "DEFEAT CAUSE"}
        </div>
        <div className="absolute right-3 top-2.5 text-[10px] font-bold tabular-nums text-amber-200/90">
          {language === "vi" ? `Bùa còn: ${talismans} ✦` : `Shields: ${talismans} ✦`} · {language === "vi" ? "Dầu" : "Oil"} {Math.round(fuel01 * 100)}%
        </div>
      </div>

      {/* Clear 2-Line Cause & Counter Explanation */}
      <div className="space-y-1.5 p-3.5 text-left">
        <p className="eadf-display text-sm font-black text-rose-200">
          {info.headline[language]}
        </p>
        <p className="text-xs leading-relaxed text-slate-200">
          <span className="font-bold text-rose-300">
            {language === "vi" ? "Vì sao thua: " : language === "ja" ? "原因: " : "Why: "}
          </span>
          {info.why[language]}
        </p>
        <p className="text-xs leading-relaxed text-emerald-200">
          <span className="font-bold text-emerald-300">
            {language === "vi" ? "Cách qua màn: " : language === "ja" ? "対策: " : "Counter: "}
          </span>
          {info.counter[language]}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 border-t border-slate-800 pt-1.5 text-[10.5px] font-semibold tabular-nums text-slate-400">
          <span>
            {floorMode === "greed_vault"
              ? `${language === "vi" ? "Rương mở" : "Chests"}: ${greedChestsOpened}/${greedChestsTotal}`
              : `${language === "vi" ? "Phong Ấn" : "Seals"}: ${sealsBroken}/${sealsTotal}`}
          </span>
          <span>·</span>
          <span>
            {language === "vi"
              ? "Mất hết Bùa Hộ Thân (✦) thì 1 đòn kế tiếp sẽ gục"
              : "0 Talismans = next hit is lethal"}
          </span>
        </div>
      </div>
    </div>
  );
};
