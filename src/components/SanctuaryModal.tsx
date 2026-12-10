import React, { useMemo, useState } from "react";
import sanctuaryMuralArt from "../assets/images/sanctuary_altar_mural_1796820979641.jpg";
import { getSkillIconUrl } from "../game/shrineBossArt";
import {
  type ButtonBackdropKey,
  getButtonBackdropArtUrl,
  getMazeBlueprint2DComicUrl,
  getMazeCard2DComicUrl,
} from "../game/shrineComicArt";
import {
  BOSS_COMBAT_SKILLS_GUIDE,
  DRAGON_EGG_SPECIES,
  MAZE_BLUEPRINTS,
  MAZE_CARD_SPECS,
  MAZE_COMBAT_SKILLS_GUIDE,
  SCORE_TO_BATTLE_PACK_COST,
  SCORE_TO_EGG_COST,
  SKILL_MASTERY_SPECS,
  UPGRADE_SPECS,
  computeDualDragonCombo,
  computeFusionPreview,
  getCompanionStarLevel,
  getDragonEvolutionName,
  getDragonSpeciesById,
  getMazeCardLevel,
  getMazeCardUpgradeCost,
  getScoreAscensionCost,
  getSkillMasteryLevel,
  getSkillMasteryUpgradeCost,
  getUpgradeStatPreview,
} from "../game/shrineProgression";
import type {
  AppLanguage,
  CharacterId,
  DragonClan,
  DragonEvoPath,
  MazeBlueprintId,
  MazeCardId,
  SanctumSaveData,
  SkillMasteryId,
  UpgradeId,
} from "../game/shrineTypes";
import { DragonCompanionArtwork, DragonEggArtwork } from "./DragonVisual";
import { SanctuaryHeroesItemsPanel } from "./SanctuaryHeroesItemsPanel";
import { SanctuarySkills100Panel } from "./SanctuarySkills100Panel";

interface SanctuaryModalProps {
  sanctum: SanctumSaveData;
  language: AppLanguage;
  selectedBlueprint: MazeBlueprintId;
  initialTab?: SanctuaryTab;
  onClose: () => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
  onUpgradeSkillMastery: (skillId: SkillMasteryId) => void;
  onUpgradeCard: (cardId: MazeCardId) => void;
  onToggleCard: (cardId: MazeCardId) => void;
  onSelectBlueprint: (blueprint: MazeBlueprintId) => void;
  onExchangeEgg: () => void;
  onBuyBattlePack: () => void;
  onAscendWithPoints: () => void;
  onEquipSpecies: (speciesId: string) => void;
  onEquipSubSpecies: (speciesId: string | null) => void;
  onSetEvoPath: (speciesId: string, path: DragonEvoPath) => void;
  onUnlockSpecies: (speciesId: string) => void;
  onPerformFusion: (speciesAId: string, speciesBId: string) => void;
  onUnlockCombatSkill: (skillId: string) => void;
  onUpgradeCombatSkillWithEgg: (skillId: string) => void;
  onToggleEquipCombatSkill: (skillId: string) => void;
  onUnlockCharacter: (charId: CharacterId) => void;
  onEquipCharacter: (charId: CharacterId) => void;
  onUpgradeCharacterWithEgg: (charId: CharacterId) => void;
  onBuyConsumable: (itemId: string) => void;
  onToggleEquipConsumable: (itemId: string) => void;
  onUnlockOrUpgradeRelic: (itemId: string) => void;
  onToggleEquipRelic: (itemId: string) => void;
}

export type SanctuaryTab =
  | "upgrades"
  | "skills100"
  | "heroes_items"
  | "skills"
  | "cards"
  | "codex"
  | "fusion";

const CLANS: Array<DragonClan | "ALL"> = [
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

const UPGRADE_ART_KEY: Record<UpgradeId, ButtonBackdropKey> = {
  lantern: "reroll",
  breath: "oath_swift_shadows",
  stamina: "oath_dim_lantern",
  talisman: "blessing",
  greed: "wyrm_skills",
  ward: "story",
};

const MASTERY_ART_KEY: Record<SkillMasteryId, ButtonBackdropKey> = {
  skill_dash_nova: "oath_swift_shadows",
  skill_flare_breach: "oath_silent_bell",
  skill_clan_ult: "wyrm_skills",
  skill_boss_arts: "skills100",
};

const ModalArtBackdrop: React.FC<{
  artKey: ButtonBackdropKey;
  scrimClass?: string;
  opacityClass?: string;
}> = ({
  artKey,
  scrimClass = "from-[#060911]/92 via-[#090d18]/78 to-[#060911]/58",
  opacityClass = "opacity-45",
}) => (
  <>
    <img
      src={getButtonBackdropArtUrl(artKey)}
      alt=""
      referrerPolicy="no-referrer"
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 ${opacityClass}`}
    />
    <span
      className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${scrimClass}`}
    />
  </>
);

export const SanctuaryModal: React.FC<SanctuaryModalProps> = ({
  sanctum,
  language,
  selectedBlueprint,
  initialTab = "upgrades",
  onClose,
  onBuyUpgrade,
  onUpgradeSkillMastery,
  onUpgradeCard,
  onToggleCard,
  onSelectBlueprint,
  onExchangeEgg,
  onBuyBattlePack,
  onAscendWithPoints,
  onEquipSpecies,
  onEquipSubSpecies,
  onSetEvoPath,
  onUnlockSpecies,
  onPerformFusion,
  onUnlockCombatSkill,
  onUpgradeCombatSkillWithEgg,
  onToggleEquipCombatSkill,
  onUnlockCharacter,
  onEquipCharacter,
  onUpgradeCharacterWithEgg,
  onBuyConsumable,
  onToggleEquipConsumable,
  onUnlockOrUpgradeRelic,
  onToggleEquipRelic,
}) => {
  const [tab, setTab] = useState<SanctuaryTab>(initialTab);
  const [clanFilter, setClanFilter] = useState<DragonClan | "ALL">("ALL");
  const [onlyUnlocked, setOnlyUnlocked] = useState(false);

  const unlockedList = useMemo(
    () =>
      DRAGON_EGG_SPECIES.filter((sp) =>
        sanctum.unlockedSpeciesIds.includes(sp.id)
      ),
    [sanctum.unlockedSpeciesIds]
  );

  const [parentA, setParentA] = useState<string>(sanctum.equippedSpeciesId);
  const [parentB, setParentB] = useState<string>(
    unlockedList[1]?.id ?? unlockedList[0]?.id ?? sanctum.equippedSpeciesId
  );

  const safeA = sanctum.unlockedSpeciesIds.includes(parentA)
    ? parentA
    : sanctum.equippedSpeciesId;
  const safeB = sanctum.unlockedSpeciesIds.includes(parentB)
    ? parentB
    : sanctum.equippedSpeciesId;

  const fusionPreview = useMemo(
    () => computeFusionPreview(safeA, safeB, sanctum),
    [safeA, safeB, sanctum]
  );

  const filteredSpecies = useMemo(
    () =>
      DRAGON_EGG_SPECIES.filter((sp) => {
        if (clanFilter !== "ALL" && sp.clan !== clanFilter) return false;
        if (onlyUnlocked && !sanctum.unlockedSpeciesIds.includes(sp.id)) {
          return false;
        }
        return true;
      }),
    [clanFilter, onlyUnlocked, sanctum.unlockedSpeciesIds]
  );

  const spA = getDragonSpeciesById(safeA);
  const spB = getDragonSpeciesById(safeB);
  const starA = getCompanionStarLevel(spA.id, sanctum.speciesStars);
  const starB = getCompanionStarLevel(spB.id, sanctum.speciesStars);
  const mainSp = getDragonSpeciesById(sanctum.equippedSpeciesId);
  const mainStar = getCompanionStarLevel(mainSp.id, sanctum.speciesStars);
  const subSp = sanctum.subSpeciesId ? getDragonSpeciesById(sanctum.subSpeciesId) : null;
  const subStar = subSp ? getCompanionStarLevel(subSp.id, sanctum.speciesStars) : 1;
  const dualCombo = computeDualDragonCombo(sanctum.equippedSpeciesId, sanctum.subSpeciesId);
  const curEvoPath: DragonEvoPath =
    sanctum.evolutionPaths?.[sanctum.equippedSpeciesId] ?? "guardian";

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#04060b]/95 p-3 sm:p-5">
      <div className="eadf-panel flex max-h-[94vh] w-full max-w-4xl flex-col gap-3 overflow-hidden p-4 sm:p-5">
        {/* Header Banner with Illustrated Sanctuary Mural */}
        <div className="eadf-card relative overflow-hidden">
          <img
            src={sanctuaryMuralArt}
            alt="Sanctuary of the Wyrm"
            referrerPolicy="no-referrer"
            className="h-24 w-full object-cover object-center opacity-70 sm:h-28"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090b10]/95 via-[#090b10]/65 to-[#090b10]/90" />
          <div className="absolute inset-0 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300/90">
                WYRM SANCTUARY · {sanctum.unlockedSpeciesIds.length}/100 EGGS
              </p>
              <h2 className="eadf-display text-base font-black text-amber-50 sm:text-xl">
                {language === "vi"
                  ? "THÁNH ĐỊA · SONG LONG · TIẾN HÓA"
                  : language === "ja"
                    ? "龍神の聖域 · 双龍共鳴 · 進化"
                    : "SANCTUARY · DUAL WYRM · EVOLUTION"}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <div className="eadf-hud px-2.5 py-1.5 text-[11px] font-black text-amber-300 sm:text-xs">
                <span>★ {sanctum.spiritPoints ?? 0}đ</span>
                <span className="mx-1.5 text-amber-500/40">·</span>
                <span>🥚 {sanctum.bankedEggs}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="eadf-btn min-h-[44px] whitespace-nowrap px-3.5 py-2 text-xs font-black text-amber-200"
              >
                ✕ {language === "vi" ? "Thoát ra" : language === "ja" ? "閉じる" : "Exit"}
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="eadf-hud grid grid-cols-2 gap-1.5 p-1 sm:grid-cols-4 lg:grid-cols-7">
          {(
            [
              {
                id: "skills100" as const,
                artKey: "skills100" as const,
                activeCls: "eadf-btn-azure",
                label:
                  language === "vi"
                    ? `⚔ 100 Chiêu (${sanctum.equippedSkillIds?.length ?? 4}/4)`
                    : `⚔ 100 Skills (${sanctum.equippedSkillIds?.length ?? 4}/4)`,
              },
              {
                id: "heroes_items" as const,
                artKey: "heroes_items" as const,
                activeCls: "eadf-btn-jade",
                label:
                  language === "vi"
                    ? "Tướng & Đồ"
                    : language === "ja"
                      ? "キャラ・道具"
                      : "Heroes & Items",
              },
              {
                id: "upgrades" as const,
                artKey: "upgrades" as const,
                activeCls: "eadf-btn-gold text-amber-50",
                label:
                  language === "vi"
                    ? "Nâng Cấp & Điểm"
                    : language === "ja"
                      ? "強化・ポイント"
                      : "Upgrades & Shop",
              },
              {
                id: "skills" as const,
                artKey: "wyrm_skills" as const,
                activeCls: "eadf-btn-crimson",
                label:
                  language === "vi"
                    ? "Boss & Tinh Thông"
                    : language === "ja"
                      ? "奥義・ボス技"
                      : "Mastery & Boss",
              },
              {
                id: "cards" as const,
                artKey: "cards" as const,
                activeCls: "eadf-btn-azure",
                label:
                  language === "vi"
                    ? `Thẻ (${sanctum.equippedCards?.length ?? 0}/3)`
                    : `Cards (${sanctum.equippedCards?.length ?? 0}/3)`,
              },
              {
                id: "codex" as const,
                artKey: "mystery_egg" as const,
                activeCls: "eadf-btn-jade",
                label:
                  language === "vi"
                    ? `100 Trứng (${sanctum.unlockedSpeciesIds.length})`
                    : `100 Eggs (${sanctum.unlockedSpeciesIds.length})`,
              },
              {
                id: "fusion" as const,
                artKey: "fusion" as const,
                activeCls: "eadf-btn-violet",
                label:
                  language === "vi"
                    ? "Ghép Trứng"
                    : language === "ja"
                      ? "龍卵合成"
                      : "Egg Fusion",
              },
            ]
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`group relative overflow-hidden whitespace-nowrap px-2 py-2 text-[11px] font-extrabold ${
                  active ? `${item.activeCls} ring-1 ring-amber-300/75` : "eadf-btn"
                }`}
              >
                <ModalArtBackdrop
                  artKey={item.artKey}
                  opacityClass={active ? "opacity-60" : "opacity-35"}
                  scrimClass={
                    active
                      ? "from-[#090c14]/72 via-[#090c14]/55 to-[#090c14]/40"
                      : "from-[#070911]/92 via-[#090d18]/80 to-[#070911]/62"
                  }
                />
                <span className="relative z-10 drop-shadow">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Bodies */}
        <div className="flex-1 overflow-y-auto pr-1">
          {tab === "skills100" && (
            <SanctuarySkills100Panel
              sanctum={sanctum}
              language={language}
              onUnlockSkill={onUnlockCombatSkill}
              onUpgradeSkillWithEgg={onUpgradeCombatSkillWithEgg}
              onToggleEquipSkill={onToggleEquipCombatSkill}
              onExchangeEgg={onExchangeEgg}
            />
          )}

          {tab === "heroes_items" && (
            <SanctuaryHeroesItemsPanel
              sanctum={sanctum}
              language={language}
              onUnlockCharacter={onUnlockCharacter}
              onEquipCharacter={onEquipCharacter}
              onUpgradeCharacterWithEgg={onUpgradeCharacterWithEgg}
              onBuyConsumable={onBuyConsumable}
              onToggleEquipConsumable={onToggleEquipConsumable}
              onUnlockOrUpgradeRelic={onUnlockOrUpgradeRelic}
              onToggleEquipRelic={onToggleEquipRelic}
            />
          )}

          {tab === "upgrades" && (
            <div className="space-y-3">
              {/* Dual Dragon Partner + 5★/10★ Evolution Path Selector */}
              <div className="eadf-card grid gap-2.5 border-purple-500/40 p-3 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <DragonCompanionArtwork species={mainSp} star={mainStar} size={54} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase text-amber-300">
                      {language === "vi" ? "Nhánh Tiến Hóa (5★/10★)" : "Evolution Path"}
                    </p>
                    <p className="eadf-display truncate text-xs font-black text-amber-50">
                      {mainSp.companionName[language]} ({mainStar}★)
                    </p>
                    <div className="mt-1.5 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSetEvoPath(mainSp.id, "guardian")}
                        className={`flex-1 px-2 py-1 text-[10px] font-extrabold ${
                          curEvoPath === "guardian"
                            ? "eadf-btn-jade"
                            : "eadf-btn"
                        }`}
                      >
                        🛡 {language === "vi" ? "Thiên Hộ (+18% HP)" : "Guardian (+18% HP)"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetEvoPath(mainSp.id, "destroyer")}
                        className={`flex-1 px-2 py-1 text-[10px] font-extrabold ${
                          curEvoPath === "destroyer"
                            ? "eadf-btn-crimson"
                            : "eadf-btn"
                        }`}
                      >
                        ⚔ {language === "vi" ? "Hủy Diệt (+24% ATK)" : "Destroyer (+24% ATK)"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 border-t border-amber-500/20 pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
                  {subSp ? (
                    <DragonCompanionArtwork species={subSp} star={subStar} size={50} />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-amber-500/35 text-lg text-amber-300/60">
                      +
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase text-purple-300">
                      {language === "vi"
                        ? "Ấn Rồng Cộng Hưởng (Chỉ 1 Rồng bay cùng)"
                        : "Spirit Resonance Seal (1 Flying Dragon)"}
                    </p>
                    <select
                      value={sanctum.subSpeciesId ?? ""}
                      onChange={(e) => onEquipSubSpecies(e.target.value || null)}
                      className="eadf-select mt-1 w-full px-2 py-1 text-[11px] font-bold"
                    >
                      <option value="">
                        {language === "vi" ? "— Không gắn Ấn Rồng —" : "— None —"}
                      </option>
                      {unlockedList
                        .filter((u) => u.id !== sanctum.equippedSpeciesId)
                        .map((u) => (
                          <option key={u.id} value={u.id}>
                            #{String(u.index).padStart(3, "0")} {u.companionName[language]} ({u.clan})
                          </option>
                        ))}
                    </select>
                    {dualCombo && (
                      <p className="mt-1 text-[10px] font-semibold text-emerald-300">
                        ✦ {dualCombo.name[language]}: {dualCombo.summary[language]}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Spirit Point Exchange — Direct answer & utility for Score */}
              <div className="eadf-card border-amber-500/45 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="eadf-display text-[11px] font-black uppercase tracking-wider text-amber-300">
                      {language === "vi"
                        ? "CHỢ QUY ĐỔI ĐIỂM THÁNH ĐỊA (DÙNG ĐIỂM THƯỞNG)"
                        : language === "ja"
                          ? "ポイント交換所"
                          : "SPIRIT POINT EXCHANGE"}
                    </p>
                    <p className="text-[10.5px] text-amber-100/75">
                      {language === "vi"
                        ? "Điểm tích từ giải Phong Ấn, nhặt Trứng, Bia Đá & hạ Boss dùng để mua Trứng nâng cấp, Túi Chiến Trận đầu màn hoặc Thăng Sao trực tiếp!"
                        : language === "ja"
                          ? "獲得スコアで龍卵、戦闘パック、直接星昇格を購入できます。"
                          : "Spend Points earned from Seals, Eggs, Steles & Boss wins to buy Upgrade Eggs, Starter Packs, or direct +1★ Ascension."}
                    </p>
                  </div>
                  <span className="text-xs font-black text-amber-300 tabular-nums">
                    ★ {sanctum.spiritPoints ?? 0}đ
                  </span>
                </div>

                <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    disabled={(sanctum.spiritPoints ?? 0) < SCORE_TO_EGG_COST}
                    onClick={onExchangeEgg}
                    className={`group relative flex flex-col justify-between overflow-hidden px-3 py-2 text-left ${
                      (sanctum.spiritPoints ?? 0) >= SCORE_TO_EGG_COST
                        ? "eadf-btn-gold text-amber-50"
                        : "eadf-btn opacity-55"
                    }`}
                  >
                    <ModalArtBackdrop
                      artKey="mystery_egg"
                      opacityClass="opacity-50"
                      scrimClass="from-[#451a03]/88 via-[#78350f]/68 to-[#451a03]/45"
                    />
                    <span className="relative z-10 text-[11px] font-black drop-shadow">
                      🥚 {language === "vi" ? "Đổi +1 Trứng Kho" : language === "ja" ? "龍卵 +1" : "+1 Banked Egg"}
                    </span>
                    <span className="relative z-10 mt-0.5 text-[10px] font-bold opacity-90 drop-shadow">
                      {SCORE_TO_EGG_COST}đ
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={(sanctum.spiritPoints ?? 0) < SCORE_TO_BATTLE_PACK_COST}
                    onClick={onBuyBattlePack}
                    className={`group relative flex flex-col justify-between overflow-hidden px-3 py-2 text-left ${
                      (sanctum.spiritPoints ?? 0) >= SCORE_TO_BATTLE_PACK_COST
                        ? "eadf-btn-azure"
                        : "eadf-btn opacity-55"
                    }`}
                  >
                    <ModalArtBackdrop
                      artKey="cards"
                      opacityClass="opacity-50"
                      scrimClass="from-[#081b33]/90 via-[#0c2647]/72 to-[#071121]/50"
                    />
                    <span className="relative z-10 text-[11px] font-black drop-shadow">
                      🎒{" "}
                      {language === "vi"
                        ? `Túi Chiến Trận (${sanctum.starterPacks ?? 0})`
                        : language === "ja"
                          ? `戦闘パック (${sanctum.starterPacks ?? 0})`
                          : `Battle Pack (${sanctum.starterPacks ?? 0})`}
                    </span>
                    <span className="relative z-10 mt-0.5 text-[10px] font-bold opacity-90 drop-shadow">
                      {SCORE_TO_BATTLE_PACK_COST}đ · +1 Bùa/+1 Chuông/100% Ult
                    </span>
                  </button>

                  {(() => {
                    const ascCost = getScoreAscensionCost(mainStar);
                    const maxedStar = mainStar >= 10;
                    const canAscend = !maxedStar && (sanctum.spiritPoints ?? 0) >= ascCost;
                    return (
                      <button
                        type="button"
                        disabled={!canAscend}
                        onClick={onAscendWithPoints}
                        className={`group relative flex flex-col justify-between overflow-hidden px-3 py-2 text-left ${
                          canAscend
                            ? "eadf-btn-violet"
                            : "eadf-btn opacity-55"
                        }`}
                      >
                        <ModalArtBackdrop
                          artKey="fusion"
                          opacityClass="opacity-50"
                          scrimClass="from-[#240a3d]/90 via-[#3b0764]/72 to-[#140724]/50"
                        />
                        <span className="relative z-10 truncate text-[11px] font-black drop-shadow">
                          ★{" "}
                          {maxedStar
                            ? "MAX 10★"
                            : language === "vi"
                              ? `Thăng +1★ (${mainStar}→${mainStar + 1}★)`
                              : `Ascend +1★ (${mainStar}→${mainStar + 1}★)`}
                        </span>
                        <span className="relative z-10 mt-0.5 text-[10px] font-bold opacity-90 drop-shadow">
                          {maxedStar ? "MAX" : `${ascCost}đ`}
                        </span>
                      </button>
                    );
                  })()}
                </div>
              </div>

              <div className="eadf-hud border-amber-500/35 px-3 py-2 text-[11px] text-amber-200">
                {language === "vi"
                  ? "Mỗi nâng cấp tạo thay đổi trực tiếp trong mê cung 3D: tia đèn rộng & xa hơn, tốc độ chạy tăng kèm vệt gió, vòng bùa xoay 3D quanh người chơi và +18% Công Rồng Boss!"
                  : language === "ja"
                    ? "各強化で3Dライト範囲、移動速度、周囲の護符環、ボス攻撃力が大きく上昇します！"
                    : "Every upgrade creates visible 3D & gameplay impact: wider SpotLight beam, faster sprint + wind FX, orbiting 3D Ward Talismans, and +18% Dragon Boss ATK!"}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {UPGRADE_SPECS.map((u) => {
                  const lv = sanctum.upgrades[u.id] ?? 0;
                  const maxed = lv >= u.maxLevel;
                  const cost = u.baseCost + lv;
                  const affordable = !maxed && sanctum.bankedEggs >= cost;
                  const stat = getUpgradeStatPreview(u.id, lv, language);
                  const pct = Math.round((lv / u.maxLevel) * 100);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      disabled={!affordable}
                      onClick={() => onBuyUpgrade(u.id)}
                      className={`group relative flex flex-col justify-between gap-2 overflow-hidden p-3.5 text-left ${
                        maxed
                          ? "eadf-btn-jade"
                          : affordable
                            ? "eadf-btn"
                            : "eadf-btn opacity-65"
                      }`}
                    >
                      <ModalArtBackdrop
                        artKey={UPGRADE_ART_KEY[u.id]}
                        opacityClass={maxed ? "opacity-55" : "opacity-45"}
                        scrimClass={
                          maxed
                            ? "from-[#042b20]/90 via-[#064e3b]/74 to-[#051b15]/52"
                            : "from-[#060911]/92 via-[#090d18]/78 to-[#060911]/55"
                        }
                      />
                      <div className="relative z-10 flex items-start justify-between gap-2">
                        <div>
                          <p className="eadf-display text-xs font-black text-amber-50 drop-shadow">
                            {u.title[language]}{" "}
                            <span className="text-amber-300">
                              Lv.{lv}/{u.maxLevel}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-amber-100/85 drop-shadow">
                            {u.desc[language]}
                          </p>
                        </div>
                        <span className="eadf-hud shrink-0 px-2.5 py-1 text-xs font-black text-amber-300">
                          {maxed ? "MAX" : `${cost} 🥚`}
                        </span>
                      </div>

                      <div className="relative z-10 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-amber-100/85">{stat.current}</span>
                          {!maxed && (
                            <span className="text-emerald-300">
                              → {stat.next}
                            </span>
                          )}
                        </div>
                        <div className="eadf-meter-track h-2 w-full">
                          <div
                            className="h-full bg-gradient-to-r from-amber-600 to-amber-300 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "skills" && (
            <div className="space-y-3">
              {/* 4 Skill Mastery Upgrade Tracks */}
              <div className="eadf-card border-rose-500/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="eadf-display text-[11px] font-black uppercase tracking-wider text-rose-300">
                      {language === "vi"
                        ? "NÂNG CẤP TINH THÔNG CHIÊU THỨC (LV.1 → LV.5)"
                        : language === "ja"
                          ? "スキル熟練度強化 (LV.1 → LV.5)"
                          : "SKILL MASTERY UPGRADES (LV.1 → LV.5)"}
                    </p>
                    <p className="text-[10.5px] text-amber-100/75">
                      {language === "vi"
                        ? "Dùng Điểm (★) nâng cấp trực tiếp tầm chiêu, thời gian đóng băng, tốc độ hồi chiêu & sức mạnh Đấu Boss!"
                        : "Spend Spirit Points (★) to upgrade cooldowns, stun durations, range & Boss damage."}
                    </p>
                  </div>
                  <span className="text-xs font-black text-amber-300 tabular-nums">
                    ★ {sanctum.spiritPoints ?? 0}đ
                  </span>
                </div>

                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {SKILL_MASTERY_SPECS.map((sk) => {
                    const lv = getSkillMasteryLevel(sk.id, sanctum.skillMasteryLevels);
                    const maxed = lv >= sk.maxLevel;
                    const cost = getSkillMasteryUpgradeCost(sk.id, lv);
                    const affordable = !maxed && (sanctum.spiritPoints ?? 0) >= cost;
                    const artKey = MASTERY_ART_KEY[sk.id];
                    return (
                      <div
                        key={sk.id}
                        className="eadf-hud group relative flex flex-col justify-between gap-2.5 overflow-hidden p-3.5"
                      >
                        <ModalArtBackdrop
                          artKey={artKey}
                          opacityClass="opacity-40"
                          scrimClass="from-[#060911]/92 via-[#090d18]/80 to-[#060911]/58"
                        />
                        <div className="relative z-10">
                          <div className="flex items-start justify-between gap-2">
                            <p className="eadf-display text-xs font-black text-amber-50 drop-shadow">
                              {sk.name[language]}
                            </p>
                            <span
                              className="shrink-0 text-[11px] font-black"
                              style={{ color: sk.accentHex }}
                            >
                              Lv.{lv}/{sk.maxLevel}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10px] font-bold text-amber-300/80">
                            {sk.hotkeyLabel}
                          </p>
                          <p className="mt-1 text-[10.5px] text-amber-100/85 drop-shadow">
                            {sk.desc[language]}
                          </p>
                          <p className="mt-1 text-[10px] font-semibold text-emerald-300">
                            ✦ {sk.effectPerLevel[language]}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!affordable}
                          onClick={() => onUpgradeSkillMastery(sk.id)}
                          className={`group relative z-10 w-full overflow-hidden py-2 text-[11px] font-black ${
                            maxed
                              ? "eadf-btn-jade"
                              : affordable
                                ? "eadf-btn-gold text-amber-50"
                                : "eadf-btn opacity-65"
                          }`}
                        >
                          <ModalArtBackdrop
                            artKey={artKey}
                            opacityClass="opacity-55"
                            scrimClass={
                              maxed
                                ? "from-[#042b20]/88 via-[#064e3b]/72 to-[#042b20]/50"
                                : affordable
                                  ? "from-[#451a03]/86 via-[#78350f]/68 to-[#451a03]/45"
                                  : "from-[#070911]/90 via-[#090d18]/78 to-[#070911]/55"
                            }
                          />
                          <span className="relative z-10 drop-shadow">
                            {maxed
                              ? "MAX LV.5"
                              : language === "vi"
                                ? `Nâng Chiêu Thức (${cost}đ)`
                                : `Upgrade Skill (${cost}đ)`}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 7 Active Maze Skills Roster */}
              <div className="eadf-card border-sky-500/40 p-3">
                <p className="eadf-display text-[11px] font-black uppercase tracking-wider text-sky-300">
                  {language === "vi"
                    ? "7 CHIÊU THỨC THỰC CHIẾN TRONG MÊ CUNG (GÓC DƯỚI PHẢI KHI CHƠI)"
                    : language === "ja"
                      ? "迷宮探索7スキル（プレイ中右下に配置）"
                      : "7 MAZE COMBAT & UTILITY SKILLS (BOTTOM-RIGHT HUD)"}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {MAZE_COMBAT_SKILLS_GUIDE.map((s, idx) => {
                    const isClanSkill = s.icon === "clan";
                    const cardArt: ButtonBackdropKey =
                      idx % 3 === 0 ? "reroll" : idx % 3 === 1 ? "blessing" : "loadout";
                    return (
                      <div
                        key={s.key}
                        className="eadf-hud group relative flex items-start gap-2.5 overflow-hidden p-2.5"
                      >
                        <ModalArtBackdrop
                          artKey={cardArt}
                          opacityClass="opacity-30"
                          scrimClass="from-[#060911]/94 via-[#090d18]/82 to-[#060911]/65"
                        />
                        <img
                          src={getSkillIconUrl(s.icon)}
                          alt={s.name[language]}
                          className="relative z-10 h-9 w-9 shrink-0 rounded-lg border border-amber-500/45 bg-[#06080f] p-1"
                        />
                        <div className="relative z-10 min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="eadf-display truncate text-xs font-black text-amber-50">
                              {isClanSkill
                                ? `${mainSp.skillName[language]} (${mainSp.companionName[language]})`
                                : s.name[language]}
                            </p>
                            <span
                              className="shrink-0 text-[10px] font-black"
                              style={{ color: s.color }}
                            >
                              [{s.key}] · {s.cd}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10.5px] leading-snug text-amber-100/85">
                            {isClanSkill ? mainSp.skillDesc[language] : s.detail[language]}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5 Boss Arena Skills Roster */}
              <div className="eadf-card border-purple-500/40 p-3">
                <p className="eadf-display text-[11px] font-black uppercase tracking-wider text-purple-300">
                  {language === "vi"
                    ? "5 TUYỆT KỸ ĐẤU BOSS CỔNG TORII (KHI THOÁT MÊ CUNG)"
                    : language === "ja"
                      ? "鳥居ボス戦5スキル（迷宮脱出後に発動）"
                      : "5 TORII BOSS ARENA SKILLS (UPON EXITING MAZE)"}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {BOSS_COMBAT_SKILLS_GUIDE.map((b, idx) => {
                    const cardArt: ButtonBackdropKey =
                      idx % 2 === 0 ? "oath_silent_bell" : "wyrm_skills";
                    return (
                      <div
                        key={b.key + b.icon}
                        className="eadf-hud group relative flex items-start gap-2.5 overflow-hidden p-2.5"
                      >
                        <ModalArtBackdrop
                          artKey={cardArt}
                          opacityClass="opacity-30"
                          scrimClass="from-[#060911]/94 via-[#090d18]/82 to-[#060911]/65"
                        />
                        <img
                          src={getSkillIconUrl(b.icon)}
                          alt={b.name[language]}
                          className="relative z-10 h-9 w-9 shrink-0 rounded-lg border border-amber-500/45 bg-[#06080f] p-1"
                        />
                        <div className="relative z-10 min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="eadf-display truncate text-xs font-black text-amber-50">
                              {b.name[language]}
                            </p>
                            <span
                              className="shrink-0 text-[10px] font-black"
                              style={{ color: b.color }}
                            >
                              [{b.key}]
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10.5px] leading-snug text-amber-100/85">
                            {b.detail[language]}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "cards" && (
            <div className="space-y-3">
              {/* Maze Blueprint Selector */}
              <div className="eadf-card border-emerald-500/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="eadf-display text-[11px] font-black uppercase tracking-wider text-emerald-300">
                      {language === "vi"
                        ? "KIẾN TRÚC CỐT MÊ CUNG (5 BẢN ĐỒ ĐẶC BIỆT)"
                        : language === "ja"
                          ? "迷宮設計図（5種類の構造）"
                          : "MAZE ARCHITECTURE BLUEPRINTS"}
                    </p>
                    <p className="text-[10.5px] text-amber-100/75">
                      {language === "vi"
                        ? "Chọn Xoay Vòng Tự Động hoặc cố định kiểu kiến trúc bạn thích: Đại Sảnh Cột Trụ, Đại Lộ Vòng, Pháo Đài 3 Vòng, hoặc Tứ Cung Đại Lộ."
                        : "Auto-rotate between 5 layouts or lock your favorite courtyard/ring architecture."}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {MAZE_BLUEPRINTS.map((bp) => {
                    const active = selectedBlueprint === bp.id;
                    return (
                      <button
                        key={bp.id}
                        type="button"
                        onClick={() => onSelectBlueprint(bp.id)}
                        className={`relative flex flex-col justify-between gap-2 overflow-hidden p-2.5 text-left ${
                          active
                            ? "eadf-btn-jade"
                            : "eadf-btn"
                        }`}
                      >
                        <ModalArtBackdrop
                          artKey="cards"
                          opacityClass={active ? "opacity-38" : "opacity-24"}
                          scrimClass="from-[#050810]/94 via-[#080c17]/78 to-[#050810]/68"
                        />
                        <div className="relative z-10 overflow-hidden rounded-lg border border-amber-500/30 bg-[#05070c]">
                          <img
                            src={getMazeBlueprint2DComicUrl(bp.id)}
                            alt={bp.name[language]}
                            className="h-20 w-full object-cover object-center"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070c]/80 via-transparent to-transparent" />
                          <span
                            className="absolute right-1.5 top-1.5 rounded border border-amber-500/35 bg-[#070a12]/90 px-1.5 py-0.5 text-[8.5px] font-black uppercase tracking-wider"
                            style={{ color: bp.accentHex }}
                          >
                            {bp.id === "auto_variety" ? "5 MÊ ĐỒ" : "CỔ ĐỒ"}
                          </span>
                        </div>
                        <div className="relative z-10">
                          <span className="eadf-display block text-[11px] font-black" style={{ color: active ? "#ecfdf5" : bp.accentHex }}>
                            {active ? "✓ " : ""}
                            {bp.name[language]}
                          </span>
                          <span className="mt-0.5 block text-[10px] leading-snug text-amber-100/75">
                            {bp.summary[language]}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6 Upgradeable Maze Cards (Equip max 3) */}
              <div className="eadf-card border-cyan-500/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="eadf-display text-[11px] font-black uppercase tracking-wider text-cyan-300">
                      {language === "vi"
                        ? `BỘ THẺ MÊ CUNG CHIẾN THUẬT (TRANG BỊ ${sanctum.equippedCards?.length ?? 0}/3)`
                        : `TACTICAL MAZE DECK (${sanctum.equippedCards?.length ?? 0}/3 EQUIPPED)`}
                    </p>
                    <p className="text-[10.5px] text-amber-100/75">
                      {language === "vi"
                        ? "Dùng Điểm (★) nâng cấp Thẻ từ Lv.1→Lv.5 và bấm Trang Bị tối đa 3 thẻ mang vào mê cung!"
                        : "Spend Spirit Points (★) to upgrade Cards Lv.1→Lv.5 and equip up to 3."}
                    </p>
                  </div>
                  <span className="text-xs font-black text-amber-300 tabular-nums">
                    ★ {sanctum.spiritPoints ?? 0}đ
                  </span>
                </div>

                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {MAZE_CARD_SPECS.map((card) => {
                    const lv = getMazeCardLevel(card.id, sanctum.cardLevels);
                    const maxed = lv >= card.maxLevel;
                    const cost = getMazeCardUpgradeCost(card.id, lv);
                    const affordable = !maxed && (sanctum.spiritPoints ?? 0) >= cost;
                    const equipped = (sanctum.equippedCards ?? []).includes(card.id);

                    return (
                      <div
                        key={card.id}
                        className={`eadf-hud relative flex flex-col justify-between gap-2 overflow-hidden p-3 ${
                          equipped
                            ? "border-cyan-400/80 shadow-[0_0_16px_rgba(34,211,238,0.18)]"
                            : ""
                        }`}
                      >
                        <ModalArtBackdrop
                          artKey={equipped ? "blessing" : "loadout"}
                          opacityClass="opacity-26"
                          scrimClass="from-[#05070e]/95 via-[#090d18]/82 to-[#060911]/65"
                        />
                        <div className="relative z-10">
                          <div className="relative mb-2 overflow-hidden rounded-lg border border-amber-500/30 bg-[#05070c]">
                            <img
                              src={getMazeCard2DComicUrl(card, lv)}
                              alt={card.name[language]}
                              className="h-24 w-full object-cover object-center"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070c]/85 via-transparent to-transparent" />
                            <span className="absolute left-1.5 top-1.5 rounded border border-amber-400/45 bg-[#080b12]/90 px-1.5 py-0.5 font-mono text-[9px] font-black text-amber-300">
                              LV.{lv}
                            </span>
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="eadf-display text-xs font-black text-amber-50">
                              {card.name[language]}
                            </p>
                            <span
                              className="shrink-0 text-[11px] font-black"
                              style={{ color: card.accentHex }}
                            >
                              Lv.{lv}/{card.maxLevel}
                            </span>
                          </div>
                          <p className="mt-1 text-[10.5px] text-amber-100/80">
                            {card.desc[language]}
                          </p>
                          <p className="mt-1 text-[10px] font-semibold text-emerald-300">
                            ✦ {card.effectPerLevel[language]}
                          </p>
                        </div>

                        <div className="relative z-10 flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onToggleCard(card.id)}
                            className={`relative flex-1 overflow-hidden py-1.5 text-[11px] font-black ${
                              equipped
                                ? "eadf-btn-azure"
                                : "eadf-btn"
                            }`}
                          >
                            <ModalArtBackdrop
                              artKey="loadout"
                              opacityClass="opacity-35"
                              scrimClass="from-[#050811]/88 via-[#070b15]/68 to-[#050811]/82"
                            />
                            <span className="relative z-10 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                              {equipped
                                ? language === "vi"
                                  ? "✓ Đang Mang"
                                  : "✓ Equipped"
                                : language === "vi"
                                  ? "Trang Bị"
                                  : "Equip"}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={!affordable}
                            onClick={() => onUpgradeCard(card.id)}
                            className={`relative overflow-hidden px-2.5 py-1.5 text-[11px] font-black ${
                              maxed
                                ? "eadf-btn-jade"
                                : affordable
                                  ? "eadf-btn-gold"
                                  : "eadf-btn opacity-55"
                            }`}
                          >
                            <ModalArtBackdrop
                              artKey={maxed ? "blessing" : "fusion"}
                              opacityClass={affordable ? "opacity-42" : "opacity-22"}
                              scrimClass="from-[#0c0702]/84 via-[#180c03]/62 to-[#0c0702]/80"
                            />
                            <span className="relative z-10 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                              {maxed
                                ? "MAX"
                                : language === "vi"
                                  ? `Nâng Cấp (${cost}đ)`
                                  : `Upgrade (${cost}đ)`}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "codex" && (
            <div className="space-y-2.5">
              {/* Clan Filters */}
              <div className="flex flex-wrap items-center gap-1.5">
                {CLANS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setClanFilter(c)}
                    className={`px-2 py-1 text-[10px] font-bold ${
                      clanFilter === c
                        ? "eadf-btn-jade"
                        : "eadf-btn"
                    }`}
                  >
                    {c}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setOnlyUnlocked((v) => !v)}
                  className={`ml-auto px-2.5 py-1 text-[10px] font-bold ${
                    onlyUnlocked
                      ? "eadf-btn-gold"
                      : "eadf-btn"
                  }`}
                >
                  {onlyUnlocked
                    ? language === "vi"
                      ? "Đang lọc: Đã mở"
                      : "Unlocked Only"
                    : language === "vi"
                      ? "Hiện: Tất cả 100"
                      : "Show All 100"}
                </button>
              </div>

              {/* 100 Egg Grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">
                {filteredSpecies.map((sp) => {
                  const unlocked = sanctum.unlockedSpeciesIds.includes(sp.id);
                  const equipped = sanctum.equippedSpeciesId === sp.id;
                  const star = getCompanionStarLevel(sp.id, sanctum.speciesStars);
                  const canUnlock = !unlocked && sanctum.bankedEggs >= 2;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      disabled={!unlocked && !canUnlock}
                      onClick={() =>
                        unlocked ? onEquipSpecies(sp.id) : onUnlockSpecies(sp.id)
                      }
                      className={`flex flex-col items-center p-2 text-center ${
                        equipped
                          ? "eadf-btn-gold"
                          : unlocked
                            ? "eadf-btn"
                            : canUnlock
                              ? "eadf-btn-jade"
                              : "eadf-btn opacity-55"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between text-[9px] font-bold">
                        <span className="opacity-75">
                          #{String(sp.index).padStart(3, "0")}
                        </span>
                        <span
                          className="text-[8px] font-black uppercase"
                          style={{
                            color: equipped ? "#271402" : sp.secondaryHex,
                          }}
                        >
                          {sp.rarity}
                        </span>
                      </div>

                      <div className="my-1">
                        {unlocked ? (
                          <DragonCompanionArtwork
                            species={sp}
                            star={star}
                            size={52}
                          />
                        ) : (
                          <DragonEggArtwork species={sp} locked size={48} />
                        )}
                      </div>

                      <p className="eadf-display line-clamp-1 text-[10px] font-extrabold">
                        {sp.companionName[language]}
                      </p>
                      <p className="text-[9px] opacity-80">
                        {sp.clan} · {sp.skillName[language]}
                      </p>
                      <span className="mt-1 text-[9px] font-black">
                        {equipped
                          ? `✓ ${star}★`
                          : unlocked
                            ? `${star}★`
                            : "2 🥚"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "fusion" && (
            <div className="space-y-3">
              {/* Fusion Mode Shortcuts */}
              <div className="eadf-card flex flex-wrap items-center justify-between gap-2 border-purple-500/40 p-3 text-xs">
                <p className="max-w-xl text-[11px] text-amber-100/80">
                  {language === "vi"
                    ? "Ghép Trứng Cùng Loài (A + A) để thăng +1★ trực tiếp giúp Rồng tiến hóa rực rỡ hơn! Hoặc ghép 2 Loài Khác Nhau (A + B) để lai tạo & mở khóa loài Rồng mới cao cấp hơn trong bộ 100 Trứng."
                    : language === "ja"
                      ? "同種合成(A+A)で即+1★進化！異種合成(A+B)で上位の新たな守護龍を解放できます！"
                      : "Same-Species Fusion (A + A) directly ascends +1★! Cross-Breed Fusion (A + B) discovers & unlocks a higher-tier Dragon from the 100-egg roster!"}
                </p>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setParentB(safeA)}
                    className="eadf-btn-gold px-2.5 py-1.5 text-[11px] font-bold"
                  >
                    ★ Thăng Sao (A + A)
                  </button>
                  {unlockedList.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        const other = unlockedList.find((u) => u.id !== safeA);
                        if (other) setParentB(other.id);
                      }}
                      className="eadf-btn-violet px-2.5 py-1.5 text-[11px] font-bold"
                    >
                      ✦ Lai Tạo Mới (A + B)
                    </button>
                  )}
                </div>
              </div>

              {/* A + B -> Result Altar */}
              <div className="grid items-center gap-3 sm:grid-cols-3">
                {/* Parent A */}
                <div className="eadf-hud flex flex-col items-center p-3">
                  <span className="text-[10px] font-bold uppercase text-amber-300/75">
                    {language === "vi" ? "Trứng Nguồn A" : "Parent A"}
                  </span>
                  <div className="my-2">
                    <DragonCompanionArtwork
                      species={spA}
                      star={starA}
                      size={68}
                    />
                  </div>
                  <select
                    value={safeA}
                    onChange={(e) => setParentA(e.target.value)}
                    className="eadf-select w-full px-2 py-1.5 text-xs font-bold"
                  >
                    {unlockedList.map((u) => (
                      <option key={u.id} value={u.id}>
                        #{String(u.index).padStart(3, "0")} {u.companionName[language]} (
                        {getCompanionStarLevel(u.id, sanctum.speciesStars)}★)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Parent B */}
                <div className="eadf-hud flex flex-col items-center p-3">
                  <span className="text-[10px] font-bold uppercase text-amber-300/75">
                    {language === "vi" ? "Trứng Kết Hợp B" : "Parent B"}
                  </span>
                  <div className="my-2">
                    <DragonCompanionArtwork
                      species={spB}
                      star={starB}
                      size={68}
                    />
                  </div>
                  <select
                    value={safeB}
                    onChange={(e) => setParentB(e.target.value)}
                    className="eadf-select w-full px-2 py-1.5 text-xs font-bold"
                  >
                    {unlockedList.map((u) => (
                      <option key={u.id} value={u.id}>
                        #{String(u.index).padStart(3, "0")} {u.companionName[language]} (
                        {getCompanionStarLevel(u.id, sanctum.speciesStars)}★)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Resulting Evolution Preview */}
                <div className="eadf-card flex flex-col items-center border-amber-400/65 p-3 text-center">
                  <span className="eadf-display text-[10px] font-black uppercase tracking-wider text-amber-300">
                    {fusionPreview.isNewUnlock
                      ? language === "vi"
                        ? "MỞ KHÓA LOÀI MỚI!"
                        : "NEW SPECIES UNLOCK!"
                      : language === "vi"
                        ? "TIẾN HÓA THĂNG SAO!"
                        : "STAR ASCENSION!"}
                  </span>
                  <div className="my-2">
                    <DragonCompanionArtwork
                      species={fusionPreview.resultSpecies}
                      star={fusionPreview.resultStar}
                      size={74}
                    />
                  </div>
                  <p className="eadf-display text-xs font-black text-amber-50">
                    #{String(fusionPreview.resultSpecies.index).padStart(3, "0")}{" "}
                    {fusionPreview.resultSpecies.companionName[language]}
                  </p>
                  <p className="text-[10px] font-bold text-emerald-300">
                    {fusionPreview.resultStar}★ ·{" "}
                    {getDragonEvolutionName(fusionPreview.resultStar, language)}
                  </p>
                  <button
                    type="button"
                    disabled={!fusionPreview.valid}
                    onClick={() => onPerformFusion(safeA, safeB)}
                    className={`group relative mt-2.5 w-full overflow-hidden py-2.5 text-xs font-black uppercase tracking-wider ${
                      fusionPreview.valid
                        ? "eadf-btn-violet"
                        : "eadf-btn cursor-not-allowed opacity-55"
                    }`}
                  >
                    <ModalArtBackdrop
                      artKey="fusion"
                      opacityClass="opacity-55"
                      scrimClass="from-[#240a3d]/88 via-[#3b0764]/72 to-[#140724]/50"
                    />
                    <span className="relative z-10 drop-shadow">
                      {fusionPreview.valid
                        ? language === "vi"
                          ? `KẾT HỢP (${fusionPreview.eggCost} 🥚)`
                          : language === "ja"
                            ? `合成する (${fusionPreview.eggCost} 🥚)`
                            : `FUSE NOW (${fusionPreview.eggCost} 🥚)`
                        : fusionPreview.reason?.[language] ?? "Unavailable"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Permanent Sticky Bottom Exit Footer Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-amber-500/25 pt-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-100/80">
            <span className="text-amber-300 tabular-nums">★ {sanctum.spiritPoints ?? 0}đ</span>
            <span className="text-amber-500/40">·</span>
            <span className="text-emerald-300 tabular-nums">🥚 {sanctum.bankedEggs}</span>
            <span className="hidden text-[11px] text-amber-200/60 sm:inline">
              · {language === "vi" ? "Bấm ESC hoặc nút Thoát để quay lại" : "Press ESC or Exit to return"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {tab !== "upgrades" && (
              <button
                type="button"
                onClick={() => setTab("upgrades")}
                className="eadf-btn group relative min-h-[44px] overflow-hidden whitespace-nowrap px-3.5 py-2 text-xs font-bold"
              >
                <ModalArtBackdrop artKey="upgrades" opacityClass="opacity-45" />
                <span className="relative z-10 drop-shadow">
                  {language === "vi" ? "⚡ Về Thánh Địa" : "⚡ Sanctum"}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="eadf-btn-gold group relative min-h-[44px] overflow-hidden whitespace-nowrap px-5 py-2 text-xs font-black uppercase tracking-wider text-amber-50"
            >
              <ModalArtBackdrop
                artKey="continue_run"
                opacityClass="opacity-55"
                scrimClass="from-[#451a03]/88 via-[#78350f]/68 to-[#451a03]/45"
              />
              <span className="relative z-10 drop-shadow">
                {language === "vi" ? "← Thoát ra (Đóng)" : language === "ja" ? "← 閉じる" : "← Exit & Return"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
