import React from "react";
import { getBossPortraitUrl, getSkillIconUrl } from "../game/shrineBossArt";
import {
  DRAGON_EGG_SPECIES,
  getDragonEvolutionName,
} from "../game/shrineProgression";
import type { AppLanguage, BossDuelState } from "../game/shrineTypes";
import { BossDuelArena } from "./BossDuelArena";

interface BossDuelModalProps {
  duel: BossDuelState;
  language: AppLanguage;
  onTriggerBurst: () => void;
  onTriggerParry: () => void;
  onTriggerBurn: () => void;
  onTriggerHeal: () => void;
  onTriggerUltimate: () => void;
  onCompleteDuel: () => void;
}

export const BossDuelModal: React.FC<BossDuelModalProps> = ({
  duel,
  language,
  onTriggerBurst,
  onTriggerParry,
  onTriggerBurn,
  onTriggerHeal,
  onTriggerUltimate,
  onCompleteDuel,
}) => {
  const species =
    DRAGON_EGG_SPECIES.find((d) => d.id === duel.speciesId) ??
    DRAGON_EGG_SPECIES[0];

  const dragonPct = Math.max(
    0,
    Math.min(100, (duel.dragonHp / Math.max(1, duel.dragonMaxHp)) * 100)
  );
  const bossPct = Math.max(
    0,
    Math.min(100, (duel.bossHp / Math.max(1, duel.bossMaxHp)) * 100)
  );

  const strikeReady = duel.strikeCooldown <= 0;
  const cdPct = Math.max(0, Math.min(100, ((2.2 - duel.strikeCooldown) / 2.2) * 100));
  const parryReady = duel.bossChargeTimer > 0 || duel.parryCooldown <= 0;
  const burnReady = (duel.burnCooldown ?? 0) <= 0;
  const healReady = (duel.healCooldown ?? 0) <= 0;
  const ultPct = Math.max(0, Math.min(100, duel.wyrmUltGauge ?? 0));
  const ultReady = ultPct >= 100;

  const bossPortrait = getBossPortraitUrl(duel.archetype);

  const timeText =
    duel.timeVerdict === "fast"
      ? language === "vi"
        ? `Qua nhanh ${duel.clearDurationSec}s (Boss ×${duel.timeMultiplier})`
        : language === "ja"
          ? `速攻突破 ${duel.clearDurationSec}s (×${duel.timeMultiplier})`
          : `Fast Clear ${duel.clearDurationSec}s (×${duel.timeMultiplier})`
      : duel.timeVerdict === "slow"
        ? language === "vi"
          ? `Qua chậm ${duel.clearDurationSec}s (Boss ×${duel.timeMultiplier})`
          : language === "ja"
            ? `遅延突破 ${duel.clearDurationSec}s (×${duel.timeMultiplier})`
            : `Slow Clear ${duel.clearDurationSec}s (×${duel.timeMultiplier})`
        : language === "vi"
          ? `Tốc độ chuẩn ${duel.clearDurationSec}s (Boss ×${duel.timeMultiplier})`
          : language === "ja"
            ? `標準 ${duel.clearDurationSec}s (×${duel.timeMultiplier})`
            : `Normal ${duel.clearDurationSec}s (×${duel.timeMultiplier})`;

  const adText =
    duel.adVerdict === "none"
      ? language === "vi"
        ? `0 QC · Boss Cuồng Nộ (×${duel.adMultiplier})`
        : language === "ja"
          ? `広告0回 · ボス狂暴 (×${duel.adMultiplier})`
          : `0 Ads · Boss Enraged (×${duel.adMultiplier})`
      : duel.adVerdict === "some"
        ? language === "vi"
          ? `${duel.adsWatchedThisRun} QC · Boss Suy Yếu (×${duel.adMultiplier})`
          : language === "ja"
            ? `広告${duel.adsWatchedThisRun}回 · 弱体 (×${duel.adMultiplier})`
            : `${duel.adsWatchedThisRun} Ads · Weakened (×${duel.adMultiplier})`
        : language === "vi"
          ? `${duel.adsWatchedThisRun} QC · Boss Yếu Ớt (×${duel.adMultiplier})`
          : language === "ja"
            ? `広告${duel.adsWatchedThisRun}回 · 大幅弱体 (×${duel.adMultiplier})`
            : `${duel.adsWatchedThisRun} Ads · Heavily Weakened (×${duel.adMultiplier})`;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#06080d]/95 p-2.5 sm:p-5">
      <div className="eadf-panel flex max-h-[96vh] w-full max-w-2xl flex-col gap-2.5 overflow-y-auto p-3.5 sm:gap-3 sm:p-4">
        {/* Header & Boss Portrait Badge */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <img
              src={bossPortrait}
              alt={duel.bossName}
              className="h-12 w-12 shrink-0 rounded-xl border border-amber-500/60 object-cover shadow-md sm:h-14 sm:w-14"
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-400 sm:text-[11px]">
                {language === "vi"
                  ? `ĐẤU TRƯỜNG CỔNG TORII · TẦNG ${duel.bossFloor}`
                  : language === "ja"
                    ? `鳥居ボス決戦・第${duel.bossFloor}層`
                    : `TORII GATE SHOWDOWN · ${duel.bossFloor}F`}
              </p>
              <h2 className="eadf-display text-base font-extrabold text-white sm:text-xl">
                {duel.bossName}{" "}
                <span className="text-xs font-semibold text-rose-300">
                  — {duel.bossTitle}
                </span>
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-bold text-amber-100/80">
            <span>{timeText}</span>
            <span className="text-amber-500/40">·</span>
            <span className={duel.adVerdict === "none" ? "text-rose-300" : "text-emerald-300"}>
              {adText}
            </span>
            {duel.floorEggCollected && (
              <>
                <span className="text-amber-500/40">·</span>
                <span className="text-amber-300">
                  {language === "vi" ? "Trứng +25%" : "Egg +25%"}
                </span>
              </>
            )}
            {duel.dualComboName && (
              <>
                <span className="text-amber-500/40">·</span>
                <span className="text-purple-300">✦ {duel.dualComboName}</span>
              </>
            )}
            <span className="text-amber-500/40">·</span>
            <span className={duel.bossTraitWeaknessHit ? "text-sky-300" : "text-slate-300"}>
              {duel.bossTraitLabel}
            </span>
          </div>
        </div>

        {/* HP Bars */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="eadf-card p-2">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold sm:text-xs">
              <span className="truncate text-emerald-300">
                {species.companionName[language]} ({duel.dragonStarBefore}★)
              </span>
              <span className="tabular-nums text-slate-300">
                {duel.dragonHp}/{duel.dragonMaxHp}
              </span>
            </div>
            <div className="eadf-meter-track h-2.5 w-full">
              <div
                className="h-full bg-gradient-to-r from-emerald-700 to-emerald-400 transition-all duration-150"
                style={{ width: `${dragonPct}%` }}
              />
            </div>
            <p className="mt-1 truncate text-[10px] text-slate-400">
              {getDragonEvolutionName(duel.dragonStarBefore, language)} ·{" "}
              {duel.evoPath === "destroyer"
                ? language === "vi"
                  ? "Hủy Diệt"
                  : "Destroyer"
                : language === "vi"
                  ? "Thiên Hộ"
                  : "Guardian"}{" "}
              · ATK {duel.dragonAtk}
              {duel.dragonGuardActive ? " · 🛡 -50% DMG" : ""}
            </p>
          </div>

          <div className="eadf-card p-2">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold sm:text-xs">
              <span className="truncate text-rose-300">{duel.bossName}</span>
              <span className="tabular-nums text-slate-300">
                {duel.bossHp}/{duel.bossMaxHp}
              </span>
            </div>
            <div className="eadf-meter-track h-2.5 w-full">
              <div
                className="h-full bg-gradient-to-r from-rose-700 to-rose-400 transition-all duration-150"
                style={{ width: `${bossPct}%` }}
              />
            </div>
            <p className="mt-1 truncate text-[10px] text-slate-400">
              {duel.archetype.toUpperCase()} · ATK {duel.bossAtk}
              {duel.parriesLanded > 0 ? ` · 🛡 ${duel.parriesLanded}` : ""}
              {(duel.bossBurnTurns ?? 0) > 0 ? ` · 🔥 Burn ${duel.bossBurnTurns}T` : ""}
            </p>
          </div>
        </div>

        {/* Interactive 60fps 2D Canvas Arena */}
        <BossDuelArena duel={duel} onTapStrike={onTriggerBurst} />

        {/* 5-Skill Tactical Combat Deck OR Verdict CTA */}
        {duel.status === "fighting" ? (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              {/* 1. Long Kích (Burst Strike) */}
              <button
                type="button"
                disabled={!strikeReady}
                onClick={onTriggerBurst}
                className={`relative flex flex-col items-center justify-center gap-0.5 overflow-hidden px-2 py-2 text-center ${
                  strikeReady ? "eadf-btn-crimson" : "eadf-btn"
                }`}
              >
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 bg-rose-500/25 transition-all"
                  style={{ width: `${Math.round(cdPct)}%` }}
                />
                <div className="relative z-10 flex items-center gap-1.5">
                  <img src={getSkillIconUrl("burst")} alt="" className="h-5 w-5" />
                  <span className="text-[11px] font-black uppercase sm:text-xs">
                    {language === "vi" ? "Long Kích" : language === "ja" ? "龍撃" : "Strike"}
                  </span>
                </div>
                <span className="relative z-10 text-[9.5px] font-bold opacity-90">
                  {strikeReady ? "1.85× ATK [Space]" : `${duel.strikeCooldown.toFixed(1)}s`}
                </span>
              </button>

              {/* 2. Khiên Phản Đòn (Parry Guard) */}
              <button
                type="button"
                disabled={!parryReady}
                onClick={onTriggerParry}
                className={`relative flex flex-col items-center justify-center gap-0.5 overflow-hidden px-2 py-2 text-center ${
                  duel.bossChargeTimer > 0
                    ? "eadf-btn-gold"
                    : parryReady
                      ? "eadf-btn-azure"
                      : "eadf-btn"
                }`}
              >
                <div className="relative z-10 flex items-center gap-1.5">
                  <img src={getSkillIconUrl("parry")} alt="" className="h-5 w-5" />
                  <span className="text-[11px] font-black uppercase sm:text-xs">
                    {duel.bossChargeTimer > 0
                      ? language === "vi"
                        ? "ĐỠ NGAY!"
                        : language === "ja"
                          ? "反撃!"
                          : "PARRY!"
                      : language === "vi"
                        ? "Khiên Đỡ"
                        : language === "ja"
                          ? "盾パリィ"
                          : "Parry"}
                  </span>
                </div>
                <span className="relative z-10 text-[9.5px] font-bold opacity-90">
                  {duel.bossChargeTimer > 0
                    ? "⚡ 1.95× +38% Ult"
                    : parryReady
                      ? "[E] 0.85×"
                      : `${duel.parryCooldown.toFixed(1)}s`}
                </span>
              </button>

              {/* 3. Song Long Tuyệt Kỹ (Ultimate Combo) */}
              <button
                type="button"
                disabled={!ultReady}
                onClick={onTriggerUltimate}
                className={`relative flex flex-col items-center justify-center gap-0.5 overflow-hidden px-2 py-2 text-center ${
                  ultReady ? "eadf-btn-violet" : "eadf-btn"
                }`}
              >
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 bg-purple-500/35 transition-all"
                  style={{ width: `${Math.round(ultPct)}%` }}
                />
                <div className="relative z-10 flex items-center gap-1.5">
                  <img src={getSkillIconUrl("ultimate")} alt="" className="h-5 w-5" />
                  <span className="text-[11px] font-black uppercase sm:text-xs">
                    {language === "vi" ? "Tuyệt Kỹ" : language === "ja" ? "双龍奥義" : "Wyrm Ult"}
                  </span>
                </div>
                <span className="relative z-10 text-[9.5px] font-bold text-amber-200">
                  {ultReady ? "🔥 3.25× +Heal [R]" : `${Math.round(ultPct)}%`}
                </span>
              </button>
            </div>

            {/* Tactical 2 Skills: [Q] Burn Mark + [F] Dragon Sanctuary Guard */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!burnReady}
                onClick={onTriggerBurn}
                className={`flex items-center justify-center gap-2 px-2.5 py-2 text-left ${
                  burnReady ? "eadf-btn-gold" : "eadf-btn"
                }`}
              >
                <img src={getSkillIconUrl("burn")} alt="" className="h-5 w-5 shrink-0" />
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[11px] font-black uppercase">
                    {language === "vi"
                      ? "Hỏa Diễm Ấn [Q]"
                      : language === "ja"
                        ? "龍炎印 [Q]"
                        : "Inferno Burn [Q]"}
                  </div>
                  <div className="truncate text-[9.5px] font-semibold opacity-90">
                    {burnReady
                      ? language === "vi"
                        ? "1.35× + Đốt 3 lượt (-22% Công Boss)"
                        : "1.35× + 3T Burn (-22% Boss ATK)"
                      : `${(duel.burnCooldown ?? 0).toFixed(1)}s`}
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={!healReady}
                onClick={onTriggerHeal}
                className={`flex items-center justify-center gap-2 px-2.5 py-2 text-left ${
                  healReady ? "eadf-btn-jade" : "eadf-btn"
                }`}
              >
                <img src={getSkillIconUrl("heal")} alt="" className="h-5 w-5 shrink-0" />
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[11px] font-black uppercase">
                    {language === "vi"
                      ? "Long Hồn Hộ Mệnh [F]"
                      : language === "ja"
                        ? "龍魂守護 [F]"
                        : "Wyrm Guard [F]"}
                  </div>
                  <div className="truncate text-[9.5px] font-semibold opacity-90">
                    {healReady
                      ? language === "vi"
                        ? "+22% HP & Giảm 50% Sát Thương"
                        : "+22% HP & -50% Incoming DMG"
                      : `${(duel.healCooldown ?? 0).toFixed(1)}s`}
                  </div>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onCompleteDuel}
            className={`w-full py-3.5 text-sm font-black uppercase tracking-wider ${
              duel.status === "won" ? "eadf-btn-jade" : "eadf-btn-gold"
            }`}
          >
            {duel.status === "won"
              ? duel.starAwarded
                ? language === "vi"
                  ? `THẮNG BOSS! RỒNG NHẬN +1★ (${duel.dragonStarAfter}★) → TIẾP TỤC`
                  : language === "ja"
                    ? `ボス撃破！+1★ 獲得 (${duel.dragonStarAfter}★) → 次へ`
                    : `VICTORY! +1★ GAINED (${duel.dragonStarAfter}★) → CONTINUE`
                : language === "vi"
                  ? "THẮNG BOSS MAX 10★! NHẬN +3 TRỨNG → TIẾP TỤC"
                  : language === "ja"
                    ? "MAX 10★ 撃破！龍卵+3獲得 → 次へ"
                    : "VICTORY AT 10★! +3 EGGS EARNED → CONTINUE"
              : language === "vi"
                ? "RỒNG THUA (0★) — VẪN QUA TẦNG → VÀO THÁNH ĐỊA"
                : language === "ja"
                  ? "敗北 (0★) — 次の階層へ進めます"
                  : "DEFEATED (0★) — STAGE CLEARED → CONTINUE"}
          </button>
        )}

        {/* Concise Tactical Guide */}
        <div className="eadf-card px-3 py-2 text-[10.5px] leading-relaxed text-slate-300">
          {language === "vi" ? (
            <>
              <p>1. Bộ 5 Tuyệt Kỹ: Long Kích [Space] · Khiên Đỡ [E] · Hỏa Diễm Ấn [Q] (Đốt Boss) · Hộ Mệnh [F] (+22% HP & Khiên) · Tuyệt Kỹ [R].</p>
              <p>2. Khi Boss tụ lực Vòng Vàng-Đỏ, bấm ĐỠ NGAY để phản 1.95× ATK, giữ chuỗi Combo & nạp +38% Tuyệt Kỹ!</p>
              <p>3. Thắng nhận +1★ vĩnh viễn + Điểm Thánh Địa; Thua vẫn qua tầng nhưng 0★.</p>
            </>
          ) : language === "ja" ? (
            <>
              <p>1. 5スキル戦：龍撃 [Space] · 盾パリィ [E] · 龍炎印 [Q] (燃焼) · 龍魂守護 [F] (回復+盾) · 双龍奥義 [R]。</p>
              <p>2. ボスが赤金リングを溜めた瞬間に「反撃!」を押すと1.95×反射＆コンボ維持！</p>
              <p>3. 勝利で+1★永続進化＆ポイント獲得、敗北しても次層へ進めます。</p>
            </>
          ) : (
            <>
              <p>1. 5-Skill Kit: Strike [Space] · Parry [E] · Inferno Burn [Q] (3T DoT) · Wyrm Guard [F] (+HP/Shield) · Ult [R].</p>
              <p>2. Tap PARRY on the Red-Gold Ring for 1.95× counter, Combo multiplier & +38% Ult!</p>
              <p>3. Victory grants +1★ & Spirit Points; Defeat advances at 0★.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
