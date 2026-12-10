import React, { useEffect, useState } from "react";
import type { AdRewardKind, AppLanguage } from "../game/shrineTypes";

interface RewardedAdModalProps {
  kind: AdRewardKind;
  language: AppLanguage;
  onComplete: (kind: AdRewardKind) => void;
  onCancel: () => void;
}

const AD_LABELS: Record<
  AdRewardKind,
  { title: Record<AppLanguage, string>; reward: Record<AppLanguage, string> }
> = {
  revive: {
    title: {
      vi: "Hồi Sinh Tại Chỗ (Không Giới Hạn)",
      en: "Revive In Place (Unlimited)",
      ja: "その場復活（無制限）",
    },
    reward: {
      vi: "Giữ nguyên Tầng, Phong Ấn, Điểm · Đẩy lùi quái · +4.5s Khiên Tàng Hình",
      en: "Keep floor, seals & score · Push monsters away · +4.5s Shield & Cloak",
      ja: "階層・封印・スコアを維持＆全敵を怯ませ4.5秒無敵",
    },
  },
  double_clear: {
    title: {
      vi: "Nhân Đôi Phần Thưởng Qua Tầng",
      en: "Double Floor Clear Bonus",
      ja: "階層クリア報酬ボーナス",
    },
    reward: {
      vi: "Nhận ngay +2 Trứng Nâng Cấp & +500 Điểm Đền Thờ",
      en: "Gain +2 Banked Dragon Eggs & +500 Shrine Score",
      ja: "強化用龍卵+2個＆スコア+500獲得",
    },
  },
  rescue_eggs: {
    title: {
      vi: "Cứu Trứng Rồng Về Thánh Địa",
      en: "Rescue Floor Eggs",
      ja: "龍卵の聖域回収",
    },
    reward: {
      vi: "Bảo toàn +1 Trứng Nâng Cấp mang về Thánh Địa",
      en: "Safely extract +1 Dragon Egg back to Sanctuary",
      ja: "聖域へ龍卵+1個を保護して持ち帰る",
    },
  },
  pre_run_blessing: {
    title: {
      vi: "Phúc Lành Đầu Ván",
      en: "Pre-Run Shrine Blessing",
      ja: "出発の加護",
    },
    reward: {
      vi: "Bắt đầu với +1 Bùa Hộ Thân & Radar Quái/Trứng toàn tầng",
      en: "Start floor with +1 Extra Talisman & Full Minimap Radar",
      ja: "護符+1枚＆全フロアレーダー付きで探索開始",
    },
  },
  mystery_egg: {
    title: {
      vi: "Trứng Rồng Bí Ẩn",
      en: "Mystery Dragon Egg",
      ja: "神秘の龍卵",
    },
    reward: {
      vi: "Nhận +1 Trứng Rồng vào kho Thánh Địa để ấp & nâng cấp",
      en: "Adds +1 Dragon Egg directly to your Sanctuary bank",
      ja: "聖域の倉庫に龍卵+1個を追加",
    },
  },
  battery: {
    title: {
      vi: "Nạp Đầy Dầu Đèn & Giải Nguyền",
      en: "Sacred Oil Refill & Cleanse",
      ja: "灯油全回復＆呪い解除",
    },
    reward: {
      vi: "Hồi 100% Dầu đèn & xóa Lời Nguyền Tắt Đèn ngay lập tức",
      en: "Refills 100% Lantern Oil & removes Witch Blackout Curse",
      ja: "灯油を100%回復し暗闇の呪いを即解除",
    },
  },
  radar: {
    title: {
      vi: "Radar Thần Nhãn (18 giây)",
      en: "Spirit Radar (18s)",
      ja: "神眼レーダー（18秒）",
    },
    reward: {
      vi: "Hiện toàn bộ Phong Ấn, Trứng Rồng, Cổng Thật & Quái trên Minimap 18s",
      en: "Reveals all Seals, Dragon Eggs, True Gate & Monsters on Minimap for 18s",
      ja: "18秒間ミニマップに封印・卵・鳥居・全敵を表示",
    },
  },
};

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  kind,
  language,
  onComplete,
  onCancel,
}) => {
  const [remaining, setRemaining] = useState(3.0);

  useEffect(() => {
    setRemaining(3.0);
    const id = window.setInterval(() => {
      setRemaining((prev) => Math.max(0, Number((prev - 0.1).toFixed(1))));
    }, 100);
    return () => window.clearInterval(id);
  }, [kind]);

  const info = AD_LABELS[kind];
  const progress = Math.min(100, Math.round(((3.0 - remaining) / 3.0) * 100));
  const ready = remaining <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070c]/95 p-4">
      <div className="eadf-panel w-full max-w-md p-5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
            REWARDED AD PREVIEW · ADMOB READY
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="eadf-btn px-2.5 py-1 text-xs font-bold"
          >
            ✕
          </button>
        </div>

        <h3 className="eadf-display mt-3 text-lg font-black text-white">
          {info.title[language]}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-emerald-300">
          {info.reward[language]}
        </p>

        <div className="eadf-card mt-4 p-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-300">
            <span>
              {ready
                ? language === "vi"
                  ? "Đã sẵn sàng nhận thưởng!"
                  : language === "ja"
                    ? "報酬の受け取り準備完了！"
                    : "Reward Ready!"
                : language === "vi"
                  ? `Đang phát quảng cáo thử nghiệm (${remaining.toFixed(1)}s)...`
                  : language === "ja"
                    ? `広告再生テスト中 (${remaining.toFixed(1)}s)...`
                    : `Simulated Rewarded Ad (${remaining.toFixed(1)}s)...`}
            </span>
            <span className="tabular-nums text-amber-300">{progress}%</span>
          </div>
          <div className="eadf-meter-track h-2.5 w-full">
            <div
              className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            disabled={!ready}
            onClick={() => onComplete(kind)}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-wider ${
              ready ? "eadf-btn-jade" : "eadf-btn cursor-not-allowed opacity-60"
            }`}
          >
            {language === "vi"
              ? "NHẬN PHẦN THƯỞNG"
              : language === "ja"
                ? "報酬を受け取る"
                : "CLAIM REWARD"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="eadf-btn px-4 py-3 text-xs font-bold"
          >
            {language === "vi" ? "Đóng" : language === "ja" ? "閉じる" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
};
