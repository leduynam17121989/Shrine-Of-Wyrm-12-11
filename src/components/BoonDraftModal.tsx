import React from "react";
import type { AppLanguage, BoonDraftOption } from "../game/shrineTypes";

interface BoonDraftModalProps {
  choices: BoonDraftOption[];
  language: AppLanguage;
  onSelectBoon: (boonId: string) => void;
}

export const BoonDraftModal: React.FC<BoonDraftModalProps> = ({
  choices,
  language,
  onSelectBoon,
}) => {
  const title =
    language === "vi"
      ? "CHỌN KỸ NĂNG KẾT HỢP COMBO"
      : language === "ja"
        ? "共鳴スキル強化を選択"
        : "CHOOSE A ROGUELITE BOON";
  const subtitle =
    language === "vi"
      ? "Chọn 1 thẻ nâng cấp — ghép hệ Lửa + Băng / Lôi tạo Chiêu Thức Hợp Kích bùng nổ"
      : language === "ja"
        ? "1枚選択 — 属性を組み合わせて強力な共鳴奥義を発動"
        : "Pick 1 upgrade — pair Fire + Frost or Thunder elements to unleash Synergies";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
      <div className="w-full max-w-4xl rounded-xl border border-amber-500/40 bg-[#0b0f19] p-6 shadow-2xl">
        <div className="mb-5 text-center">
          <div className="text-xs font-semibold tracking-widest text-amber-300/80">
            ROGUELITE BOON DRAFT · [1] [2] [3]
          </div>
          <h2 className="mt-1 text-2xl font-bold text-amber-100">{title}</h2>
          <p className="mt-1 text-sm text-slate-300">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {choices.map((opt, idx) => {
            const b = opt.boon;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBoon(b.id)}
                className="group relative flex flex-col justify-between rounded-xl border border-slate-700/90 bg-[#111726] p-4 text-left transition-transform duration-150 hover:-translate-y-1 hover:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                style={{
                  boxShadow: `0 10px 26px -10px ${b.accentHex}55`,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-400">
                    <span style={{ color: b.accentHex }}>
                      {b.tagLabel[language]}
                    </span>
                    <span className="tabular-nums text-amber-200/90">
                      [{idx + 1}] Lv.{opt.currentStacks} → Lv.{opt.nextStacks}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-lg font-bold text-slate-100 group-hover:text-amber-200">
                    {b.name[language]}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {b.summary[language]}
                  </p>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-800 pt-3">
                  {opt.unlocksSynergy && (
                    <div
                      className="rounded-lg border px-2.5 py-2 text-xs font-semibold"
                      style={{
                        borderColor: `${opt.unlocksSynergy.accentHex}88`,
                        backgroundColor: `${opt.unlocksSynergy.accentHex}18`,
                        color: opt.unlocksSynergy.accentHex,
                      }}
                    >
                      ⚡ {opt.unlocksSynergy.name[language]}
                      <div className="mt-0.5 font-normal text-slate-200">
                        {opt.unlocksSynergy.summary[language]}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                    <span>
                      {language === "vi"
                        ? "CHỌN THẺ NÀY"
                        : language === "ja"
                          ? "この強化を選択"
                          : "CLAIM BOON"}
                    </span>
                    <span>→</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
