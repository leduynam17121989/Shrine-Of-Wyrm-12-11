import React, { useMemo, useState } from "react";
import {
  SAMURAI_INVENTORY_SCROLL_ART,
  getCombatSkill2DGraphicUrl,
  getInventoryItem2DIconUrl,
  getMazeCard2DComicUrl,
} from "../game/shrineComicArt";
import {
  CHAPTER_SPECS,
  DRAGON_EGG_SPECIES,
  MAZE_CARD_SPECS,
  getCompanionStarLevel,
  getDragonSpeciesById,
  getMazeCardLevel,
} from "../game/shrineProgression";
import {
  COMBAT_SKILLS_100,
  PLAYABLE_CHARACTERS,
  SHRINE_ITEMS_CATALOG,
  getCombatSkillSpec,
  getInventoryItemSpec,
} from "../game/shrineSkillsCatalog";
import type { HudSnapshot, MazeCardId } from "../game/shrineTypes";
import { DragonCompanionArtwork } from "./DragonVisual";
import type { SanctuaryTab } from "./SanctuaryModal";

interface InventoryBagModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onUseConsumable: (slotIndex: number) => void;
  onBuyConsumable: (itemId: string) => void;
  onToggleEquipConsumable: (itemId: string) => void;
  onUnlockOrUpgradeRelic: (itemId: string) => void;
  onToggleEquipRelic: (itemId: string) => void;
  onOpenSanctuaryTab: (tab: SanctuaryTab) => void;
  onOpenStory: () => void;
}

type BagTab = "run_loot" | "stash_collection";

export const InventoryBagModal: React.FC<InventoryBagModalProps> = ({
  hud,
  onClose,
  onUseConsumable,
  onBuyConsumable,
  onToggleEquipConsumable,
  onUnlockOrUpgradeRelic,
  onToggleEquipRelic,
  onOpenSanctuaryTab,
  onOpenStory,
}) => {
  const lang = hud.sanctum.language;
  const inRun =
    hud.phase === "playing_seals" ||
    hud.phase === "playing_escape" ||
    hud.phase === "paused";
  const [tab, setTab] = useState<BagTab>(inRun ? "run_loot" : "stash_collection");

  const s = hud.sanctum;
  const spiritPts = s.spiritPoints ?? 0;
  const ownedConsumables = s.ownedConsumables ?? {};
  const equippedConsumables = s.equippedConsumableIds ?? [];
  const unlockedRelics = s.unlockedRelicIds ?? [];
  const equippedRelics = s.equippedRelicIds ?? [];
  const relicLevels = s.relicLevels ?? {};
  const unlockedSkills = s.unlockedSkillIds ?? [];
  const unlockedChars = s.unlockedCharacterIds ?? ["warden_kaito"];
  const unlockedChapters = s.unlockedLoreChapters ?? [];

  const totalConsumableQty = useMemo(
    () => Object.values(ownedConsumables).reduce((acc, n) => acc + Math.max(0, n), 0),
    [ownedConsumables]
  );

  const consumableItems = useMemo(
    () => SHRINE_ITEMS_CATALOG.filter((item) => item.kind === "consumable"),
    []
  );

  const passiveRelics = useMemo(
    () => SHRINE_ITEMS_CATALOG.filter((item) => item.kind === "relic"),
    []
  );

  const floorDragonSpec = hud.floorEggSpeciesId
    ? getDragonSpeciesById(hud.floorEggSpeciesId)
    : null;

  const copy = {
    title:
      lang === "vi"
        ? "TÚI ĐỒ & KHO BÁU HÀNH TRANG"
        : lang === "ja"
          ? "戦利品袋＆聖域宝物庫"
          : "ADVENTURER BAG & RELIC VAULT",
    sub:
      lang === "vi"
        ? "Kiểm tra vật phẩm nhặt được trong mê cung, trang bị mang theo và mục tiêu sưu tầm"
        : lang === "ja"
          ? "迷宮で拾った戦利品、装備中の法具、やり込み収集進捗を確認"
          : "Inspect maze loot picked up this run, equipped gear & long-term collection progress",
    tabRun:
      lang === "vi"
        ? "🎒 Đang Mang Trong Màn"
        : lang === "ja"
          ? "🎒 現在の迷宮所持品"
          : "🎒 Current Run Bag",
    tabStash:
      lang === "vi"
        ? "🏺 Kho Báu & Tiến Độ"
        : lang === "ja"
          ? "🏺 永久宝物＆図鑑"
          : "🏺 Permanent Vault",
    close: lang === "vi" ? "Đóng ✕" : lang === "ja" ? "閉じる ✕" : "Close ✕",
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#04060c]/92 p-2.5 sm:p-5"
      onClick={onClose}
    >
      <div
        className="eadf-panel flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Crisp Armory Header Artwork */}
        <div className="relative h-32 shrink-0 overflow-hidden border-b border-amber-500/35 sm:h-40">
          <img
            src={SAMURAI_INVENTORY_SCROLL_ART}
            alt={copy.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070911] via-[#070911]/55 to-[#070911]/25" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-3.5 sm:p-5">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                {hud.equippedCharacter.name} Lv.{hud.equippedCharacter.level} ·{" "}
                {hud.floor}F {hud.biome.name[lang]}
              </p>
              <h2 className="eadf-display text-lg font-black text-amber-50 sm:text-2xl">
                {copy.title}
              </h2>
              <p className="text-[11px] font-medium text-amber-100/85 drop-shadow">
                {copy.sub}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-black">
              <span className="text-amber-300 drop-shadow tabular-nums">
                🥚 {s.bankedEggs}
              </span>
              <span className="text-sky-300 drop-shadow tabular-nums">
                ★ {spiritPts.toLocaleString()}đ
              </span>
              <button
                type="button"
                onClick={onClose}
                className="eadf-btn-crimson px-3 py-1.5 text-xs font-black"
              >
                {copy.close}
              </button>
            </div>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/25 bg-[#090c14] px-4 py-2.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab("run_loot")}
              className={`px-3.5 py-2 text-xs font-black ${
                tab === "run_loot" ? "eadf-btn-gold" : "eadf-btn"
              }`}
            >
              {copy.tabRun}
            </button>
            <button
              type="button"
              onClick={() => setTab("stash_collection")}
              className={`px-3.5 py-2 text-xs font-black ${
                tab === "stash_collection" ? "eadf-btn-gold" : "eadf-btn"
              }`}
            >
              {copy.tabStash}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-amber-200/80 tabular-nums">
            <span>🐉 {s.unlockedSpeciesIds.length}/100</span>
            <span>·</span>
            <span>⚔ {unlockedSkills.length}/{COMBAT_SKILLS_100.length}</span>
            <span>·</span>
            <span>🏺 {unlockedRelics.length}/{passiveRelics.length}</span>
            <span>·</span>
            <span>📖 {unlockedChapters.length}/{CHAPTER_SPECS.length}</span>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {tab === "run_loot" ? (
            <>
              {/* 1. Live Maze Pickups & Objectives */}
              <div>
                <h3 className="eadf-display mb-2 text-xs font-black uppercase tracking-wider text-amber-300">
                  {lang === "vi"
                    ? "Vật Phẩm Nhặt Được & Trang Thái Trong Tầng"
                    : lang === "ja"
                      ? "フロア内で拾得したアイテム・状態"
                      : "Floor Pickups & Live Run Supplies"}
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="eadf-card p-3">
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "Bùa Hộ Thân" : lang === "ja" ? "護符" : "Ward Talismans"}
                    </p>
                    <p className="mt-1 text-xl font-black text-amber-300 tabular-nums">
                      ✦ {hud.talismans}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-300">
                      {lang === "vi" ? "Tự đỡ 1 đòn quái" : "Blocks 1 lethal hit"}
                    </p>
                  </div>

                  <div className="eadf-card p-3">
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "Chuông Dụ Quái [Q]" : lang === "ja" ? "囮の鈴 [Q]" : "Decoy Bells [Q]"}
                    </p>
                    <p className="mt-1 text-xl font-black text-yellow-300 tabular-nums">
                      🔔 {hud.decoyBells}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-300">
                      {lang === "vi" ? "Đánh lạc hướng Oni" : "Lures Blind Oni away"}
                    </p>
                  </div>

                  <div className="eadf-card p-3">
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "Phá Tường [B]" : lang === "ja" ? "破壁回数 [B]" : "Wall Breaches [B]"}
                    </p>
                    <p className="mt-1 text-xl font-black text-rose-300 tabular-nums">
                      🧱 {hud.wallBreachesLeft}/{hud.maxWallBreaches}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-300">
                      {lang === "vi" ? "Đục lối tắt qua đá" : "Carves stone shortcuts"}
                    </p>
                  </div>

                  <div className="eadf-card p-3">
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "Dầu Đèn Lồng" : lang === "ja" ? "灯油残量" : "Lantern Oil"}
                    </p>
                    <p className="mt-1 text-xl font-black text-emerald-300 tabular-nums">
                      🏮 {Math.round(hud.fuel01 * 100)}%
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-300">
                      {lang === "vi"
                        ? "Nhặt bình dầu trên đường"
                        : "Refill via floor flasks"}
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Floor Egg, Seals, Memory Stele, Score */}
              <div className="grid gap-2.5 sm:grid-cols-3">
                <div className="eadf-card flex items-center gap-3 p-3">
                  {floorDragonSpec ? (
                    <DragonCompanionArtwork
                      species={floorDragonSpec}
                      star={getCompanionStarLevel(floorDragonSpec.id, s.speciesStars)}
                      size={44}
                    />
                  ) : (
                    <span className="text-2xl">🥚</span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "Trứng Rồng Tầng" : lang === "ja" ? "階層の龍卵" : "Floor Dragon Egg"}
                    </p>
                    <p
                      className={`text-sm font-black tabular-nums ${
                        hud.floorEggCollected ? "text-yellow-300" : "text-slate-300"
                      }`}
                    >
                      {hud.floorEggCollected
                        ? lang === "vi"
                          ? "Đã Nhặt 1/1 ✓ (+25% Boss)"
                          : "Claimed 1/1 ✓ (+25% Boss)"
                        : lang === "vi"
                          ? "Chưa Nhặt (0/1)"
                          : "Unclaimed (0/1)"}
                    </p>
                  </div>
                </div>

                <div className="eadf-card p-3">
                  <p className="text-[11px] font-bold text-amber-200/75">
                    {lang === "vi" ? "Phong Ấn & Bia Ký Ức" : lang === "ja" ? "封印・記憶石碑" : "Seals & Memory Stele"}
                  </p>
                  <p className="mt-1 text-sm font-black text-sky-300 tabular-nums">
                    💠 {hud.sealsBroken}/{hud.sealsTotal} {lang === "vi" ? "Ấn" : "Seals"} · 📜{" "}
                    {hud.loreFoundFloor ? "1/1 ✓" : "0/1"}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-300 tabular-nums">
                    ★ {hud.score} {lang === "vi" ? "điểm tầng này" : "run score"}
                  </p>
                </div>

                <div className="eadf-card p-3">
                  <p className="text-[11px] font-bold text-amber-200/75">
                    {lang === "vi" ? "Phúc Lành & Cộng Hưởng" : lang === "ja" ? "加護・共鳴" : "Synergy & Blessings"}
                  </p>
                  <p className="mt-1 text-sm font-black text-emerald-300">
                    {hud.biomeSynergyActive
                      ? lang === "vi"
                        ? "⚡ Cộng Hưởng Hệ Rồng (+20%)"
                        : "⚡ Dragon Biome Synergy (+20%)"
                      : lang === "vi"
                        ? "Chưa kích hoạt Cộng Hưởng Hệ"
                        : "Standard Element Resonance"}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-300">
                    {hud.activeOaths.length > 0
                      ? `🩸 ${hud.activeOaths.length} ${lang === "vi" ? "Khế Ước Huyết Nguyệt" : "Oaths"}`
                      : hud.hasPreRunBlessing
                        ? "✨ Pre-Run Blessing Active"
                        : lang === "vi"
                          ? "Không có lời nguyền đầu ván"
                          : "No active oaths"}
                  </p>
                </div>
              </div>

              {/* 3. Equipped Belt Consumables [5-6] + Quick Use */}
              <div>
                <h3 className="eadf-display mb-2 text-xs font-black uppercase tracking-wider text-emerald-300">
                  {lang === "vi"
                    ? "Túi Đai Lưng Mang Theo [Phím 5–6]"
                    : lang === "ja"
                      ? "携帯消耗品スロット [5–6]"
                      : "Equipped Belt Consumables [Keys 5–6]"}
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {hud.consumableSlots.map((slot, idx) => {
                    const spec = getInventoryItemSpec(slot.id);
                    return (
                      <div key={slot.id} className="eadf-card flex items-center gap-3 p-3">
                        {spec && (
                          <img
                            src={getInventoryItem2DIconUrl(spec)}
                            alt={slot.name}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 shrink-0 rounded-lg border border-amber-500/45 object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-black text-amber-50">
                            [{idx + 5}] {slot.name} ·{" "}
                            <span className="text-emerald-300 tabular-nums">×{slot.charges}</span>
                          </p>
                          <p className="text-[11px] text-slate-300">
                            {spec?.effectNote[lang] ?? ""}
                          </p>
                        </div>
                        {inRun ? (
                          <button
                            type="button"
                            disabled={slot.charges <= 0 || slot.cooldown > 0}
                            onClick={() => onUseConsumable(idx)}
                            className="eadf-btn-jade shrink-0 px-3 py-1.5 text-xs font-black"
                          >
                            {slot.cooldown > 0
                              ? `${Math.ceil(slot.cooldown)}s`
                              : lang === "vi"
                                ? "Dùng"
                                : "Use"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onBuyConsumable(slot.id)}
                            className="eadf-btn-gold shrink-0 px-3 py-1.5 text-xs font-black"
                          >
                            +{spec?.pointCost ?? 0}đ
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Equipped 4 Skills [1-4], Relics & Maze Cards */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="eadf-display text-xs font-black uppercase tracking-wider text-rose-300">
                      {lang === "vi" ? "4 Chiêu Thức Đang Trang Bị" : "4 Equipped Combat Skills"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onOpenSanctuaryTab("skills100")}
                      className="text-[11px] font-bold text-amber-300 hover:underline"
                    >
                      {lang === "vi" ? "Đổi chiêu →" : "Change →"}
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {hud.loadoutSkills.map((sk, idx) => (
                      <div key={sk.id} className="eadf-card flex items-center gap-2.5 p-2">
                        <img
                          src={getCombatSkill2DGraphicUrl(getCombatSkillSpec(sk.id), sk.level)}
                          alt={sk.name}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-md border border-amber-500/40 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-black text-white">
                            [{idx + 1}] {sk.name}{" "}
                            <span className="text-amber-300">Lv.{sk.level}</span>
                          </p>
                          <p className="truncate text-[10px] text-slate-300">{sk.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="eadf-display text-xs font-black uppercase tracking-wider text-cyan-300">
                      {lang === "vi" ? "Cổ Vật & Thẻ Mê Cung Đang Gắn" : "Equipped Relics & Maze Cards"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onOpenSanctuaryTab("cards")}
                      className="text-[11px] font-bold text-amber-300 hover:underline"
                    >
                      {lang === "vi" ? "Quản lý →" : "Manage →"}
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {equippedRelics.map((rid) => {
                      const relic = passiveRelics.find((r) => r.id === rid);
                      if (!relic) return null;
                      const lv = relicLevels[rid] ?? 1;
                      return (
                        <div key={rid} className="eadf-card flex items-center gap-2.5 p-2">
                          <img
                            src={getInventoryItem2DIconUrl(relic)}
                            alt={relic.name[lang]}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 shrink-0 rounded-md border border-amber-500/40 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-black text-amber-100">
                              {relic.name[lang]} <span className="text-emerald-300">Lv.{lv}</span>
                            </p>
                            <p className="truncate text-[10px] text-slate-300">
                              {relic.effectNote[lang]}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {hud.equippedCards.map((cid: MazeCardId) => {
                      const card = MAZE_CARD_SPECS.find((c) => c.id === cid);
                      if (!card) return null;
                      const lv = getMazeCardLevel(cid, s.cardLevels);
                      return (
                        <div key={cid} className="eadf-card flex items-center gap-2.5 p-2">
                          <img
                            src={getMazeCard2DComicUrl(card, lv)}
                            alt={card.name[lang]}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 shrink-0 rounded-md border border-sky-400/40 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-black text-sky-100">
                              {card.name[lang]} <span className="text-sky-300">Lv.{lv}</span>
                            </p>
                            <p className="truncate text-[10px] text-slate-300">
                              {card.desc[lang]}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {equippedRelics.length === 0 && hud.equippedCards.length === 0 && (
                      <div className="eadf-card p-3 text-xs text-slate-400">
                        {lang === "vi"
                          ? "Chưa gắn Cổ Vật hay Thẻ Mê Cung nào."
                          : "No Relics or Maze Cards currently equipped."}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* PERMANENT STASH & REPLAY GOALS */}
              <div>
                <h3 className="eadf-display mb-2 text-xs font-black uppercase tracking-wider text-amber-300">
                  {lang === "vi"
                    ? "Kho Tài Sản & Mục Tiêu Sưu Tầm Dài Hạn"
                    : lang === "ja"
                      ? "永久資産＆長期コレクション目標"
                      : "Permanent Treasury & Collection Goals"}
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => onOpenSanctuaryTab("codex")}
                    className="eadf-card p-3 text-left transition hover:border-amber-400/70"
                  >
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "🐉 Bộ Sưu Tập Rồng" : "🐉 Dragon Codex"}
                    </p>
                    <p className="mt-1 text-lg font-black text-amber-300 tabular-nums">
                      {s.unlockedSpeciesIds.length}/{DRAGON_EGG_SPECIES.length}
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {lang === "vi" ? "Bấm xem 100 Trứng →" : "Inspect 100 Dragons →"}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenSanctuaryTab("skills100")}
                    className="eadf-card p-3 text-left transition hover:border-rose-400/70"
                  >
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "⚔ Kho 100 Chiêu Thức" : "⚔ 100 Combat Skills"}
                    </p>
                    <p className="mt-1 text-lg font-black text-rose-300 tabular-nums">
                      {unlockedSkills.length}/{COMBAT_SKILLS_100.length}
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {lang === "vi" ? "Mở & nâng chiêu mới →" : "Unlock & upgrade →"}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenSanctuaryTab("heroes_items")}
                    className="eadf-card p-3 text-left transition hover:border-sky-400/70"
                  >
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "🎭 Tướng & Trang Bị" : "🎭 Samurai & Gear"}
                    </p>
                    <p className="mt-1 text-lg font-black text-sky-300 tabular-nums">
                      {unlockedChars.length}/{PLAYABLE_CHARACTERS.length} · {totalConsumableQty}{" "}
                      {lang === "vi" ? "Vật phẩm" : "Items"}
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {lang === "vi" ? "Đổi tướng & mua túi →" : "Switch hero & shop →"}
                    </p>
                  </button>

                  <div className="eadf-card p-3">
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "🥚 Trứng & ★ Điểm Linh Hồn" : "🥚 Eggs & ★ Spirit Points"}
                    </p>
                    <p className="mt-1 text-base font-black text-amber-300 tabular-nums">
                      {s.bankedEggs} 🥚 · {spiritPts.toLocaleString()}đ
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {lang === "vi"
                        ? "Dùng điểm mua chiêu/đồ, dùng trứng nâng cấp"
                        : "Points unlock gear; Eggs upgrade levels"}
                    </p>
                  </div>

                  <div className="eadf-card p-3">
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "🎒 Gói Hành Trang & Tầng Cao" : "🎒 Packs & Best Floor"}
                    </p>
                    <p className="mt-1 text-base font-black text-emerald-300 tabular-nums">
                      {s.starterPacks ?? 0} {lang === "vi" ? "Gói" : "Packs"} · {s.highestUnlockedFloor}F
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {lang === "vi"
                        ? `Điểm kỷ lục: ${s.bestScore.toLocaleString()}đ`
                        : `Best Score: ${s.bestScore.toLocaleString()}`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenStory}
                    className="eadf-card p-3 text-left transition hover:border-emerald-400/70"
                  >
                    <p className="text-[11px] font-bold text-amber-200/75">
                      {lang === "vi" ? "📖 Chương Truyện Cổ" : "📖 Chronicle Chapters"}
                    </p>
                    <p className="mt-1 text-lg font-black text-emerald-300 tabular-nums">
                      {unlockedChapters.length}/{CHAPTER_SPECS.length}
                    </p>
                    <p className="text-[10px] text-slate-300">
                      {lang === "vi" ? "Đọc cốt truyện 2D →" : "Read 2D comic chapters →"}
                    </p>
                  </button>
                </div>
              </div>

              {/* Owned Consumables Shop & Equip Grid */}
              <div>
                <h3 className="eadf-display mb-2 text-xs font-black uppercase tracking-wider text-emerald-300">
                  {lang === "vi"
                    ? "Tất Cả Vật Phẩm Tiêu Hao (6 Loại)"
                    : "All Consumable Supplies (6 Types)"}
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {consumableItems.map((item) => {
                    const qty = ownedConsumables[item.id] ?? 0;
                    const eq = equippedConsumables.includes(item.id);
                    return (
                      <div key={item.id} className="eadf-card flex flex-col gap-2 p-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={getInventoryItem2DIconUrl(item)}
                            alt={item.name[lang]}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 shrink-0 rounded-lg border border-amber-500/45 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-black text-amber-50">
                              {item.name[lang]}
                            </p>
                            <p className="text-[11px] font-bold text-emerald-300 tabular-nums">
                              {lang === "vi" ? "Đang có:" : "Owned:"} ×{qty}
                            </p>
                          </div>
                        </div>
                        <p className="text-[11px] leading-snug text-slate-300">
                          {item.effectNote[lang]}
                        </p>
                        <div className="mt-auto flex gap-1.5">
                          <button
                            type="button"
                            disabled={spiritPts < item.pointCost}
                            onClick={() => onBuyConsumable(item.id)}
                            className="eadf-btn-gold flex-1 py-1.5 text-[11px] font-black"
                          >
                            +{item.pointCost}đ
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleEquipConsumable(item.id)}
                            className={`flex-1 py-1.5 text-[11px] font-black ${
                              eq ? "eadf-btn-jade" : "eadf-btn"
                            }`}
                          >
                            {eq
                              ? lang === "vi"
                                ? "✓ Đang Mang"
                                : "✓ Equipped"
                              : lang === "vi"
                                ? "Mang Theo"
                                : "Equip"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sacred Relics Vault */}
              <div>
                <h3 className="eadf-display mb-2 text-xs font-black uppercase tracking-wider text-purple-300">
                  {lang === "vi"
                    ? "Cổ Vật Đền Thiêng Vĩnh Viễn (6 Loại)"
                    : "Sacred Permanent Relics (6 Types)"}
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {passiveRelics.map((relic) => {
                    const unlocked = unlockedRelics.includes(relic.id);
                    const eq = equippedRelics.includes(relic.id);
                    const lv = relicLevels[relic.id] ?? 0;
                    const costText = !unlocked
                      ? `${relic.pointCost}đ`
                      : `${relic.upgradeEggCost + lv} 🥚`;
                    const canAfford = !unlocked
                      ? spiritPts >= relic.pointCost
                      : s.bankedEggs >= relic.upgradeEggCost + lv;
                    return (
                      <div key={relic.id} className="eadf-card flex flex-col gap-2 p-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={getInventoryItem2DIconUrl(relic)}
                            alt={relic.name[lang]}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 shrink-0 rounded-lg border border-purple-400/45 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-black text-amber-50">
                              {relic.name[lang]}
                            </p>
                            <p className="text-[11px] font-bold text-purple-300 tabular-nums">
                              {unlocked ? `Lv.${lv}/5` : lang === "vi" ? "Chưa mở khóa" : "Locked"}
                            </p>
                          </div>
                        </div>
                        <p className="text-[11px] leading-snug text-slate-300">
                          {relic.effectNote[lang]}
                        </p>
                        <div className="mt-auto flex gap-1.5">
                          <button
                            type="button"
                            disabled={!canAfford || lv >= 5}
                            onClick={() => onUnlockOrUpgradeRelic(relic.id)}
                            className="eadf-btn-gold flex-1 py-1.5 text-[11px] font-black"
                          >
                            {lv >= 5
                              ? "MAX"
                              : unlocked
                                ? `↑ ${costText}`
                                : `Mở ${costText}`}
                          </button>
                          {unlocked && (
                            <button
                              type="button"
                              onClick={() => onToggleEquipRelic(relic.id)}
                              className={`flex-1 py-1.5 text-[11px] font-black ${
                                eq ? "eadf-btn-jade" : "eadf-btn"
                              }`}
                            >
                              {eq
                                ? lang === "vi"
                                  ? "✓ Đeo"
                                  : "✓ On"
                                : lang === "vi"
                                  ? "Đeo Cổ Vật"
                                  : "Equip"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
