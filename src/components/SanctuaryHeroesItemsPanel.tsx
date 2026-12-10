import React from "react";
import { Shield, Sparkles, UserCheck } from "lucide-react";
import {
  getButtonBackdropArtUrl,
  getCharacterPortraitUrl,
  getInventoryItem2DIconUrl,
} from "../game/shrineComicArt";
import { getCharacterPlaystyleLabel } from "../game/shrineRoguelite";
import {
  DEFAULT_CONSUMABLE_IDS,
  PLAYABLE_CHARACTERS,
  SHRINE_ITEMS_CATALOG,
} from "../game/shrineSkillsCatalog";
import type {
  AppLanguage,
  CharacterId,
  SanctumSaveData,
} from "../game/shrineTypes";

interface SanctuaryHeroesItemsPanelProps {
  sanctum: SanctumSaveData;
  language: AppLanguage;
  onUnlockCharacter: (charId: CharacterId) => void;
  onEquipCharacter: (charId: CharacterId) => void;
  onUpgradeCharacterWithEgg: (charId: CharacterId) => void;
  onBuyConsumable: (itemId: string) => void;
  onToggleEquipConsumable: (itemId: string) => void;
  onUnlockOrUpgradeRelic: (itemId: string) => void;
  onToggleEquipRelic: (itemId: string) => void;
}

export const SanctuaryHeroesItemsPanel: React.FC<SanctuaryHeroesItemsPanelProps> = ({
  sanctum,
  language,
  onUnlockCharacter,
  onEquipCharacter,
  onUpgradeCharacterWithEgg,
  onBuyConsumable,
  onToggleEquipConsumable,
  onUnlockOrUpgradeRelic,
  onToggleEquipRelic,
}) => {
  const unlockedChars = sanctum.unlockedCharacterIds ?? ["warden_kaito"];
  const equippedCharId = sanctum.equippedCharacterId ?? "warden_kaito";
  const equippedBelt = sanctum.equippedConsumableIds ?? DEFAULT_CONSUMABLE_IDS;
  const unlockedRelics = sanctum.unlockedRelicIds ?? [];
  const equippedRelics = sanctum.equippedRelicIds ?? [];

  const consumables = SHRINE_ITEMS_CATALOG.filter((it) => it.kind === "consumable");
  const relics = SHRINE_ITEMS_CATALOG.filter((it) => it.kind === "relic");

  return (
    <div className="space-y-4">
      {/* 1. Playable Characters Roster */}
      <div className="eadf-card border-teal-500/40 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eadf-display flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-teal-300">
            <UserCheck className="h-3.5 w-3.5" />
            <span>
              {language === "vi"
                ? `HỆ THỐNG NHÂN VẬT (${unlockedChars.length}/${PLAYABLE_CHARACTERS.length} ĐÃ MỞ)`
                : `PLAYABLE CHARACTERS (${unlockedChars.length}/${PLAYABLE_CHARACTERS.length})`}
            </span>
          </p>
          <span className="text-[10.5px] text-amber-200/65">
            {language === "vi"
              ? "Mỗi nhân vật có ngoại hình 3D đèn lồng riêng & nội tại đặc biệt"
              : "Each hero customizes your 3D lantern model & passive stats"}
          </span>
        </div>

        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PLAYABLE_CHARACTERS.map((ch) => {
            const unlocked = unlockedChars.includes(ch.id);
            const equipped = equippedCharId === ch.id;
            const lv = Math.max(1, Math.min(5, sanctum.characterLevels?.[ch.id] ?? 1));
            const maxed = lv >= 5;
            const eggCost = ch.upgradeEggCost * lv;
            const canUnlock = !unlocked && (sanctum.spiritPoints ?? 0) >= ch.unlockPointCost;
            const canUpgrade = unlocked && !maxed && sanctum.bankedEggs >= eggCost;

            return (
              <div
                key={ch.id}
                className={`eadf-hud relative flex flex-col justify-between gap-2 overflow-hidden p-2.5 ${
                  equipped
                    ? "border-emerald-400/80 shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                    : ""
                }`}
              >
                <img
                  src={getCharacterPortraitUrl(ch.id)}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060911]/92 via-[#070b15]/84 to-[#05070e]/94" />
                <div className="relative z-10 flex items-start gap-2.5">
                  <img
                    src={getCharacterPortraitUrl(ch.id)}
                    alt={ch.name[language]}
                    referrerPolicy="no-referrer"
                    className={`h-14 w-14 shrink-0 rounded-xl border border-amber-500/40 object-cover ${
                      !unlocked ? "grayscale opacity-70" : ""
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="eadf-display truncate text-xs font-black text-amber-50">
                        {ch.name[language]}
                      </p>
                      <span
                        className="shrink-0 text-[10px] font-black"
                        style={{ color: ch.accentHex }}
                      >
                        Lv.{lv}/5
                      </span>
                    </div>
                    <p className="text-[10px] font-bold text-amber-200/65">
                      {ch.title[language]}
                    </p>
                    <p className="mt-1 text-[10px] font-semibold text-emerald-300">
                      ✦ {ch.passiveSummary[language]}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold text-cyan-300">
                      ⚔ {getCharacterPlaystyleLabel(ch.id, language)}
                    </p>
                  </div>
                </div>

                <p className="relative z-10 text-[10px] leading-snug text-amber-100/80">
                  {ch.lore[language]}
                </p>

                {!unlocked ? (
                  <button
                    type="button"
                    disabled={!canUnlock}
                    onClick={() => onUnlockCharacter(ch.id)}
                    className={`relative z-10 w-full overflow-hidden py-1.5 text-[11px] font-black ${
                      canUnlock
                        ? "eadf-btn-gold"
                        : "eadf-btn opacity-55"
                    }`}
                  >
                    <img
                      src={getButtonBackdropArtUrl("fusion")}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-36"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-[#120b03]/76" />
                    <span className="relative z-10 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                      {language === "vi"
                        ? `Mở Nhân Vật (${ch.unlockPointCost}★)`
                        : `Unlock (${ch.unlockPointCost}★)`}
                    </span>
                  </button>
                ) : (
                  <div className="relative z-10 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEquipCharacter(ch.id)}
                      className={`relative overflow-hidden py-1.5 text-[10.5px] font-black ${
                        equipped
                          ? "eadf-btn-jade"
                          : "eadf-btn"
                      }`}
                    >
                      <img
                        src={getButtonBackdropArtUrl("loadout")}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-32"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-[#060911]/74" />
                      <span className="relative z-10">
                        {equipped
                          ? language === "vi"
                            ? "Đang Chọn ✓"
                            : "Active ✓"
                          : language === "vi"
                            ? "Chọn Tướng"
                            : "Select"}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeCharacterWithEgg(ch.id)}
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
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-36"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-[#0b0714]/74" />
                      <span className="relative z-10">
                        {maxed ? "MAX LV.5" : `Nâng (${eggCost} 🥚)`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Active Consumables Belt [5] [6] */}
      <div className="eadf-card border-amber-500/45 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eadf-display flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {language === "vi"
                ? `VẬT PHẨM TIÊU HAO (MANG TỐI ĐA 2 MÓN · PHÍM [5] & [6])`
                : `CONSUMABLES BELT (${equippedBelt.length}/2 · KEYS [5] & [6])`}
            </span>
          </p>
        </div>

        <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {consumables.map((item) => {
            const count = sanctum.ownedConsumables?.[item.id] ?? 0;
            const beltIdx = equippedBelt.indexOf(item.id);
            const inBelt = beltIdx >= 0;
            const canBuy = (sanctum.spiritPoints ?? 0) >= item.pointCost;

            return (
              <div
                key={item.id}
                className={`eadf-hud relative flex flex-col justify-between gap-2 overflow-hidden p-2.5 ${
                  inBelt
                    ? "border-amber-400/75 shadow-[0_0_14px_rgba(245,158,11,0.18)]"
                    : ""
                }`}
              >
                <img
                  src={getInventoryItem2DIconUrl(item)}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060911]/92 via-[#070b15]/84 to-[#05070e]/94" />
                <div className="relative z-10 flex items-start gap-2.5">
                  <img
                    src={getInventoryItem2DIconUrl(item)}
                    alt={item.name[language]}
                    className="h-11 w-11 shrink-0 rounded-lg border border-amber-500/40 object-cover object-center"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="eadf-display truncate text-xs font-black text-amber-50">
                        {item.name[language]}
                      </p>
                      <span className="shrink-0 text-[10px] font-black text-amber-300 tabular-nums">
                        ×{count}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] leading-snug text-amber-100/80">
                      {item.desc[language]}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => onBuyConsumable(item.id)}
                    className={`relative overflow-hidden py-1.5 text-[10.5px] font-black ${
                      canBuy
                        ? "eadf-btn-gold"
                        : "eadf-btn opacity-55"
                    }`}
                  >
                    <img
                      src={getButtonBackdropArtUrl("fusion")}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-[#120b03]/76" />
                    <span className="relative z-10">+1 ({item.pointCost}★)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleEquipConsumable(item.id)}
                    className={`relative overflow-hidden py-1.5 text-[10.5px] font-black ${
                      inBelt
                        ? "eadf-btn-azure"
                        : "eadf-btn"
                    }`}
                  >
                    <img
                      src={getButtonBackdropArtUrl("loadout")}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-32"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-[#060911]/74" />
                    <span className="relative z-10">
                      {inBelt ? `Phím [${beltIdx + 5}] ✓` : "Đeo Vào Đai"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Equippable Passive Relics (Max 2, Lv.1..5) */}
      <div className="eadf-card border-purple-500/40 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eadf-display flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-purple-300">
            <Shield className="h-3.5 w-3.5" />
            <span>
              {language === "vi"
                ? `CỔ VẬT ĐỀN THIÊNG (${equippedRelics.length}/2 Ô · NÂNG CẤP BẰNG TRỨNG 🥚)`
                : `PASSIVE SHRINE RELICS (${equippedRelics.length}/2 SLOTS)`}
            </span>
          </p>
        </div>

        <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {relics.map((rel) => {
            const unlocked = unlockedRelics.includes(rel.id);
            const equipped = equippedRelics.includes(rel.id);
            const lv = Math.max(1, Math.min(5, sanctum.relicLevels?.[rel.id] ?? 1));
            const maxed = lv >= 5;
            const eggCost = rel.upgradeEggCost * lv;
            const canAction = !unlocked
              ? (sanctum.spiritPoints ?? 0) >= rel.pointCost
              : !maxed && sanctum.bankedEggs >= eggCost;

            return (
              <div
                key={rel.id}
                className={`eadf-hud relative flex flex-col justify-between gap-2 overflow-hidden p-2.5 ${
                  equipped
                    ? "border-purple-400/80 shadow-[0_0_14px_rgba(168,85,247,0.2)]"
                    : ""
                }`}
              >
                <img
                  src={getInventoryItem2DIconUrl(rel)}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060911]/92 via-[#070b15]/84 to-[#05070e]/94" />
                <div className="relative z-10 flex items-start gap-2.5">
                  <img
                    src={getInventoryItem2DIconUrl(rel)}
                    alt={rel.name[language]}
                    className={`h-11 w-11 shrink-0 rounded-lg border border-amber-500/40 object-cover object-center ${
                      !unlocked ? "grayscale opacity-65" : ""
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="eadf-display truncate text-xs font-black text-amber-50">
                        {rel.name[language]}
                      </p>
                      {unlocked && (
                        <span className="shrink-0 text-[10px] font-black text-purple-300">
                          Lv.{lv}/5
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[10px] text-amber-100/80">
                      {rel.desc[language]}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold text-emerald-300">
                      ✦ {rel.effectNote[language]}
                    </p>
                  </div>
                </div>

                {!unlocked ? (
                  <button
                    type="button"
                    disabled={!canAction}
                    onClick={() => onUnlockOrUpgradeRelic(rel.id)}
                    className={`relative z-10 w-full overflow-hidden py-1.5 text-[11px] font-black ${
                      canAction
                        ? "eadf-btn-gold"
                        : "eadf-btn opacity-55"
                    }`}
                  >
                    <img
                      src={getButtonBackdropArtUrl("fusion")}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-36"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-[#120b03]/76" />
                    <span className="relative z-10">
                      {language === "vi"
                        ? `Mở Cổ Vật (${rel.pointCost}★)`
                        : `Unlock Relic (${rel.pointCost}★)`}
                    </span>
                  </button>
                ) : (
                  <div className="relative z-10 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleEquipRelic(rel.id)}
                      className={`relative overflow-hidden py-1.5 text-[10.5px] font-black ${
                        equipped
                          ? "eadf-btn-violet"
                          : "eadf-btn"
                      }`}
                    >
                      <img
                        src={getButtonBackdropArtUrl("blessing")}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-34"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-[#090612]/74" />
                      <span className="relative z-10">
                        {equipped ? "Đang Đeo ✓" : "Trang Bị"}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={!canAction}
                      onClick={() => onUnlockOrUpgradeRelic(rel.id)}
                      className={`relative overflow-hidden py-1.5 text-[10.5px] font-black ${
                        maxed
                          ? "eadf-btn-jade"
                          : canAction
                            ? "eadf-btn-violet"
                            : "eadf-btn opacity-55"
                      }`}
                    >
                      <img
                        src={getButtonBackdropArtUrl("wyrm_skills")}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-36"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-[#0b0714]/74" />
                      <span className="relative z-10">
                        {maxed ? "MAX LV.5" : `Nâng (${eggCost} 🥚)`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
