import React, { useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import {
  type ButtonBackdropKey,
  getButtonBackdropArtUrl,
  getCombatSkill2DGraphicUrl,
} from "../game/shrineComicArt";
import { SCORE_TO_EGG_COST } from "../game/shrineProgression";
import {
  COMBAT_SKILLS_100,
  DEFAULT_STARTER_SKILL_IDS,
  getCombatSkillLevel,
  getCombatSkillSpec,
  getCombatSkillUpgradeEggCost,
  getSkillEffectiveStats,
} from "../game/shrineSkillsCatalog";
import type {
  AppLanguage,
  CombatSkillEffectKind,
  DragonClan,
  SanctumSaveData,
} from "../game/shrineTypes";

interface SanctuarySkills100PanelProps {
  sanctum: SanctumSaveData;
  language: AppLanguage;
  onUnlockSkill: (skillId: string) => void;
  onUpgradeSkillWithEgg: (skillId: string) => void;
  onToggleEquipSkill: (skillId: string) => void;
  onExchangeEgg: () => void;
}

const CLAN_FILTERS: Array<DragonClan | "ALL"> = [
  "ALL",
  "Flame",
  "Mist",
  "Storm",
  "Bloodmoon",
  "Celestial",
  "Forest",
  "Desert",
  "River",
  "Frost",
  "Void",
];

const EFFECT_FILTERS: Array<CombatSkillEffectKind | "ALL"> = [
  "ALL",
  "shockwave",
  "frost_ring",
  "solar_flare",
  "shadow_veil",
  "phase_dash",
  "ward_shield",
  "oil_surge",
  "seal_chant",
  "spirit_radar",
  "astral_nova",
];

export const SanctuarySkills100Panel: React.FC<SanctuarySkills100PanelProps> = ({
  sanctum,
  language,
  onUnlockSkill,
  onUpgradeSkillWithEgg,
  onToggleEquipSkill,
  onExchangeEgg,
}) => {
  const [clanFilter, setClanFilter] = useState<DragonClan | "ALL">("ALL");
  const [effectFilter, setEffectFilter] = useState<CombatSkillEffectKind | "ALL">("ALL");
  const [onlyUnlocked, setOnlyUnlocked] = useState(false);
  const [query, setQuery] = useState("");

  const unlockedIds = sanctum.unlockedSkillIds ?? DEFAULT_STARTER_SKILL_IDS;
  const equippedIds = (sanctum.equippedSkillIds ?? DEFAULT_STARTER_SKILL_IDS).slice(0, 4);

  const filteredSkills = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMBAT_SKILLS_100.filter((sk) => {
      if (clanFilter !== "ALL" && sk.clan !== clanFilter) return false;
      if (effectFilter !== "ALL" && sk.effectKind !== effectFilter) return false;
      if (onlyUnlocked && !unlockedIds.includes(sk.id)) return false;
      if (q) {
        const hay = `${sk.index} ${sk.name[language]} ${sk.summary[language]} ${sk.clan}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [clanFilter, effectFilter, onlyUnlocked, query, unlockedIds, language]);

  return (
    <div className="space-y-3">
      {/* Points -> Eggs -> Skill Upgrade Economy Guide + Quick Egg Buy */}
      <div className="eadf-card flex flex-wrap items-center justify-between gap-2.5 border-amber-500/45 p-3">
        <div className="min-w-0 flex-1">
          <p className="eadf-display flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {language === "vi"
                ? `100 CHIÊU THỨC ĐỒ HỌA 2D · ĐÃ MỞ ${unlockedIds.length}/100`
                : language === "ja"
                  ? `100種2D図解スキル · 解放 ${unlockedIds.length}/100`
                  : `100 2D ILLUSTRATED SKILLS · ${unlockedIds.length}/100 UNLOCKED`}
            </span>
          </p>
          <p className="mt-0.5 text-[10.5px] leading-snug text-amber-100/75">
            {language === "vi"
              ? "Dùng Điểm (★) mở khóa chiêu mới hoặc mua Trứng Nâng Cấp (400đ = 1🥚). Dùng Trứng (🥚) để nâng chiêu Lv.1 → Lv.5, sau đó chọn tối đa 4 chiêu mang vào màn!"
              : "Spend Points (★) to unlock skills or buy Upgrade Eggs (400★ = 1🥚). Spend Eggs (🥚) to upgrade any skill Lv.1 → Lv.5, and equip up to 4 skills per run!"}
          </p>
        </div>
        <button
          type="button"
          disabled={(sanctum.spiritPoints ?? 0) < SCORE_TO_EGG_COST}
          onClick={onExchangeEgg}
          className={`relative shrink-0 overflow-hidden px-3 py-1.5 text-[11px] font-black whitespace-nowrap ${
            (sanctum.spiritPoints ?? 0) >= SCORE_TO_EGG_COST
              ? "eadf-btn-jade"
              : "eadf-btn opacity-55"
          }`}
        >
          <img
            src={getButtonBackdropArtUrl("mystery_egg")}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-38"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#04140e]/88 via-[#072017]/65 to-[#04140e]/88" />
          <span className="relative z-10 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
            {language === "vi"
              ? `+1 🥚 Trứng (${SCORE_TO_EGG_COST}★)`
              : `+1 🥚 Egg (${SCORE_TO_EGG_COST}★)`}
          </span>
        </button>
      </div>

      {/* Active Stage 4-Slot Loadout Strip */}
      <div className="eadf-card border-cyan-500/40 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="eadf-display text-[11px] font-black uppercase tracking-wider text-cyan-300">
            {language === "vi"
              ? `CHIÊU MANG THEO VÀO MÀN (${equippedIds.length}/4 · Phím [1] [2] [3] [4])`
              : `ACTIVE STAGE LOADOUT (${equippedIds.length}/4 · Keys [1]–[4])`}
          </p>
          <span className="text-[10px] text-amber-200/65">
            {language === "vi"
              ? "Bấm 'Mang Theo' ở bên dưới để đổi bộ chiêu bất kỳ lúc nào"
              : "Click Equip on any unlocked skill below to swap before a floor"}
          </span>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[0, 1, 2, 3].map((slotIdx) => {
            const sid = equippedIds[slotIdx];
            const spec = sid ? getCombatSkillSpec(sid) : null;
            const lv = spec ? getCombatSkillLevel(spec.id, sanctum) : 1;
            return (
              <div
                key={slotIdx}
                className="eadf-hud flex flex-col gap-1.5 p-2"
              >
                <div className="flex items-center justify-between text-[10px] font-black">
                  <span className="text-cyan-300">[{slotIdx + 1}]</span>
                  {spec && (
                    <span className="text-amber-300">Lv.{lv}</span>
                  )}
                </div>
                {spec ? (
                  <>
                    <img
                      src={getCombatSkill2DGraphicUrl(spec, lv)}
                      alt={spec.name[language]}
                      className="h-16 w-full rounded border border-amber-500/25 object-cover"
                    />
                    <p className="truncate text-[10.5px] font-bold text-amber-50">
                      {spec.name[language]}
                    </p>
                  </>
                ) : (
                  <div className="flex h-20 items-center justify-center rounded border border-dashed border-amber-500/25 text-[10px] text-amber-200/45">
                    Empty
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="eadf-card space-y-2 p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-400/75" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                language === "vi"
                  ? "Tìm trong 100 chiêu thức..."
                  : "Search 100 skills..."
              }
              className="eadf-select w-full py-1.5 pl-8 pr-3 text-xs placeholder:text-amber-200/40"
            />
          </div>
          <select
            value={effectFilter}
            onChange={(e) =>
              setEffectFilter(e.target.value as CombatSkillEffectKind | "ALL")
            }
            className="eadf-select px-2.5 py-1.5 text-[11px] font-bold"
          >
            {EFFECT_FILTERS.map((ef) => (
              <option key={ef} value={ef}>
                {ef === "ALL"
                  ? language === "vi"
                    ? "Tất cả hiệu ứng"
                    : "All Effects"
                  : ef.replace("_", " ").toUpperCase()}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setOnlyUnlocked((v) => !v)}
            className={`relative overflow-hidden px-2.5 py-1.5 text-[11px] font-bold ${
              onlyUnlocked
                ? "eadf-btn-jade"
                : "eadf-btn"
            }`}
          >
            <img
              src={getButtonBackdropArtUrl("wyrm_skills")}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="pointer-events-none absolute inset-0 bg-[#050811]/78" />
            <span className="relative z-10">
              {language === "vi" ? "Chỉ xem đã mở" : "Unlocked Only"}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1">
          {CLAN_FILTERS.map((c) => {
            const art: ButtonBackdropKey = c === "ALL" ? "wyrm_skills" : "mystery_egg";
            return (
              <button
                key={c}
                type="button"
                onClick={() => setClanFilter(c)}
                className={`relative overflow-hidden px-2 py-1 text-[10px] font-extrabold ${
                  clanFilter === c
                    ? "eadf-btn-gold"
                    : "eadf-btn"
                }`}
              >
                <img
                  src={getButtonBackdropArtUrl(art)}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-28"
                />
                <div className="pointer-events-none absolute inset-0 bg-[#060911]/72" />
                <span className="relative z-10">
                  {c === "ALL" ? (language === "vi" ? "Tất Cả (100)" : "All (100)") : c}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 100 Skills 2D Explanatory Cards */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSkills.map((sk) => {
          const unlocked = unlockedIds.includes(sk.id);
          const equippedIdx = equippedIds.indexOf(sk.id);
          const isEquipped = equippedIdx >= 0;
          const lv = getCombatSkillLevel(sk.id, sanctum);
          const eff = getSkillEffectiveStats(sk, lv);
          const eggCost = getCombatSkillUpgradeEggCost(sk, lv);
          const maxed = lv >= 5;
          const canUnlock = !unlocked && (sanctum.spiritPoints ?? 0) >= sk.unlockPointCost;
          const canUpgrade = unlocked && !maxed && sanctum.bankedEggs >= eggCost;

          return (
            <div
              key={sk.id}
              className={`eadf-card flex flex-col justify-between gap-2 p-2.5 ${
                isEquipped
                  ? "border-cyan-400/80 shadow-[0_0_16px_rgba(34,211,238,0.18)]"
                  : !unlocked
                    ? "opacity-85"
                    : ""
              }`}
            >
              <div>
                {/* Painted Dark Fantasy Skill Artwork */}
                <div className="relative overflow-hidden rounded-lg border border-amber-500/30 bg-[#05070c]">
                  <img
                    src={getCombatSkill2DGraphicUrl(sk, lv)}
                    alt={sk.name[language]}
                    className={`h-24 w-full object-cover object-center ${!unlocked ? "opacity-55 grayscale-[30%]" : ""}`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070c]/90 via-transparent to-[#05070c]/45" />
                  <span className="absolute left-1.5 top-1.5 rounded border border-amber-500/45 bg-[#080b12]/90 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-200">
                    #{String(sk.index).padStart(3, "0")}
                  </span>
                  <span
                    className="absolute right-1.5 top-1.5 rounded border border-amber-500/30 bg-[#080b12]/90 px-1.5 py-0.5 text-[9px] font-black tracking-wide"
                    style={{ color: sk.accentHex }}
                  >
                    {sk.clan}
                  </span>
                  <span className="absolute bottom-1.5 right-1.5 rounded border border-amber-400/45 bg-[#080b12]/90 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-300">
                    LV.{lv}
                  </span>
                </div>

                <div className="mt-2 flex items-start justify-between gap-2">
                  <p className="eadf-display text-xs font-black text-amber-50 leading-tight">
                    {sk.name[language]}
                  </p>
                  <span className="shrink-0 text-[10px] font-bold text-amber-300 tabular-nums">
                    {eff.cooldownSec}s
                  </span>
                </div>

                <p className="mt-1 text-[10.5px] leading-snug text-amber-100/85">
                  {sk.summary[language]}
                </p>
                <p className="mt-1 border-l-2 border-cyan-500/50 bg-[#0b101b] px-2 py-1 text-[9.5px] text-cyan-200">
                  {sk.diagramCaption[language]}
                </p>
              </div>

              <div className="relative z-10 flex flex-col gap-1.5 pt-1">
                {!unlocked ? (
                  <button
                    type="button"
                    disabled={!canUnlock}
                    onClick={() => onUnlockSkill(sk.id)}
                    className={`relative w-full overflow-hidden py-1.5 text-[11px] font-black ${
                      canUnlock
                        ? "eadf-btn-gold"
                        : "eadf-btn opacity-55"
                    }`}
                  >
                    <img
                      src={getButtonBackdropArtUrl("fusion")}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-38"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0e0802]/88 via-[#190f04]/68 to-[#0e0802]/88" />
                    <span className="relative z-10 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                      {language === "vi"
                        ? `Mở Khóa (${sk.unlockPointCost}★ Điểm)`
                        : `Unlock (${sk.unlockPointCost}★ Pts)`}
                    </span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleEquipSkill(sk.id)}
                      className={`relative overflow-hidden py-1.5 text-[10.5px] font-black ${
                        isEquipped
                          ? "eadf-btn-azure"
                          : "eadf-btn"
                      }`}
                    >
                      <img
                        src={getButtonBackdropArtUrl("loadout")}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-34"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-[#060911]/74" />
                      <span className="relative z-10 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                        {isEquipped
                          ? language === "vi"
                            ? `Đang Mang [${equippedIdx + 1}]`
                            : `Slot [${equippedIdx + 1}] ✓`
                          : language === "vi"
                            ? "Mang Theo"
                            : "Equip"}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeSkillWithEgg(sk.id)}
                      className={`relative overflow-hidden py-1.5 text-[10.5px] font-black ${
                        maxed
                          ? "eadf-btn-jade"
                          : canUpgrade
                            ? "eadf-btn-violet"
                            : "eadf-btn opacity-55"
                      }`}
                    >
                      <img
                        src={getButtonBackdropArtUrl("wyrm_skills")}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-38"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-[#0b0714]/74" />
                      <span className="relative z-10 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                        {maxed
                          ? "MAX LV.5"
                          : language === "vi"
                            ? `Nâng (${eggCost} 🥚)`
                            : `Up (${eggCost} 🥚)`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
