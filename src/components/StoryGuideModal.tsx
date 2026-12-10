import React, { useState } from "react";
import loreChronicleArt from "../assets/images/lore_chronicle_scroll_1796820978291.jpg";
import shadowCutinArt from "../assets/images/shadow_cutin_banner_1796820977994.jpg";
import {
  ONI_BESTIARY_ART,
  WARDEN_PORTRAIT_ART,
  WITCH_BESTIARY_ART,
} from "../game/shrineBossArt";
import { getChapter2DComicUrl } from "../game/shrineComicArt";
import {
  CHAPTER_LORE_CHRONICLES,
  CHAPTER_SPECS,
  DRAGON_EGG_SPECIES,
  getDragonEvolutionName,
} from "../game/shrineProgression";
import type { AppLanguage } from "../game/shrineTypes";
import { DragonCompanionArtwork } from "./DragonVisual";

interface StoryGuideModalProps {
  language: AppLanguage;
  highestUnlockedFloor: number;
  unlockedLoreChapters: number[];
  equippedSpeciesId: string;
  onClose: () => void;
}

type GuideTab = "story" | "howto" | "evolution";

export const StoryGuideModal: React.FC<StoryGuideModalProps> = ({
  language,
  highestUnlockedFloor,
  unlockedLoreChapters,
  equippedSpeciesId,
  onClose,
}) => {
  const [tab, setTab] = useState<GuideTab>("story");
  const sampleSpecies =
    DRAGON_EGG_SPECIES.find((d) => d.id === equippedSpeciesId) ??
    DRAGON_EGG_SPECIES[0];

  const labels = {
    title:
      language === "vi"
        ? "CỐT TRUYỆN & CẨM NANG ĐỀN RỒNG"
        : language === "ja"
          ? "物語と攻略ガイド"
          : "SHRINE LORE & SURVIVAL GUIDE",
    tabStory:
      language === "vi" ? "Cốt Truyện 8 Chương" : language === "ja" ? "8章の物語" : "8-Chapter Lore",
    tabHowTo:
      language === "vi" ? "Chiêu Thức, Điểm & Quái" : language === "ja" ? "技・点・妖怪図鑑" : "Skills, Score & Bestiary",
    tabEvo:
      language === "vi" ? "100 Trứng & Tiến Hóa 1–10★" : language === "ja" ? "100龍卵と10★進化" : "100 Eggs & 1–10★",
    close: language === "vi" ? "Đóng" : language === "ja" ? "閉じる" : "Close",
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#04060b]/95 p-3 sm:p-5">
      <div className="eadf-panel flex max-h-[92vh] w-full max-w-3xl flex-col gap-3 overflow-hidden p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <img
              src={WARDEN_PORTRAIT_ART}
              alt="Shrine Warden"
              className="h-11 w-11 shrink-0 rounded-xl border border-amber-400/60 object-cover"
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400">
                SHRINE OF WYRM · CHRONICLES
              </p>
              <h2 className="eadf-display text-lg font-black text-amber-50 sm:text-xl">
                {labels.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="eadf-btn min-h-[44px] whitespace-nowrap px-3.5 py-2 text-xs font-black text-amber-200"
          >
            ✕ {labels.close}
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="eadf-hud grid grid-cols-3 gap-1.5 p-1">
          {(
            [
              ["story", labels.tabStory],
              ["howto", labels.tabHowTo],
              ["evolution", labels.tabEvo],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-2 text-xs font-extrabold ${
                tab === id
                  ? "eadf-btn-gold"
                  : "eadf-btn"
              }`}
            >
              {text}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-3 overflow-y-auto pr-1 text-xs leading-relaxed text-amber-50/90">
          {tab === "story" && (
            <>
              {/* Illustrated Chronicle Scroll Header */}
              <div className="eadf-card relative h-28 overflow-hidden">
                <img
                  src={loreChronicleArt}
                  alt="Ancient Wyrm Shrine Chronicle"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090b10] via-[#090b10]/55 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                  <div>
                    <p className="eadf-display font-bold text-amber-300">
                      {language === "vi"
                        ? "Truyền Thuyết Đền Rồng Bị Nguyền (100+ Tầng)"
                        : language === "ja"
                          ? "呪われた龍神殿の伝説（100層以上）"
                          : "Legend of the Cursed Wyrm Shrine (100+ Floors)"}
                    </p>
                    <p className="text-[11px] text-amber-100/85">
                      {language === "vi"
                        ? `Bia Ký Ức đã thu thập: ${unlockedLoreChapters.length}/8 (+${unlockedLoreChapters.length * 3}% Công Rồng vĩnh viễn)`
                        : `Steles Discovered: ${unlockedLoreChapters.length}/8 (+${unlockedLoreChapters.length * 3}% Permanent ATK)`}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {CHAPTER_SPECS.map((ch) => {
                  const unlocked = highestUnlockedFloor >= ch.minFloor;
                  const steleUnlocked = unlockedLoreChapters.includes(ch.id);
                  const loreEntry = CHAPTER_LORE_CHRONICLES[ch.id];
                  return (
                    <div
                      key={ch.id}
                      className={`eadf-card overflow-hidden p-3 ${
                        unlocked ? "" : "opacity-75"
                      }`}
                    >
                      <div className="relative mb-2 overflow-hidden rounded-lg border border-amber-500/30 bg-[#05070c]">
                        <img
                          src={getChapter2DComicUrl(ch.id)}
                          alt={ch.name[language]}
                          className="h-24 w-full object-cover object-center"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070c]/80 via-transparent to-transparent" />
                        <span
                          className="absolute left-1.5 top-1.5 rounded border border-amber-500/40 bg-[#070a12]/90 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider"
                          style={{ color: ch.accentHex }}
                        >
                          {language === "vi" ? `CHƯƠNG ${ch.id}` : `CH.${ch.id}`}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="eadf-display font-black"
                          style={{ color: ch.accentHex }}
                        >
                          {ch.name[language]}
                        </span>
                        <span className="text-[10px] font-bold text-amber-200/80">
                          {unlocked ? `${ch.minFloor}F+ ✓` : `🔒 ${ch.minFloor}F`}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-amber-100/80">
                        {ch.storyText[language]}
                      </p>
                      {loreEntry && (
                        <div
                          className={`mt-2 rounded-lg border px-2 py-1.5 text-[10px] ${
                            steleUnlocked
                              ? "border-cyan-500/45 bg-cyan-950/35 text-cyan-100"
                              : "border-amber-500/20 bg-[#0b101b] text-amber-200/55"
                          }`}
                        >
                          <p className="font-bold">
                            {steleUnlocked
                              ? `📜 ${loreEntry.title[language]} · ${loreEntry.perkText[language]}`
                              : `🔒 ${loreEntry.title[language]}`}
                          </p>
                          <p className="mt-0.5">
                            {steleUnlocked
                              ? loreEntry.secretText[language]
                              : language === "vi"
                                ? "Nhặt Bia Ký Ức phát sáng xanh trong mê cung để mở bí mật."
                                : "Find the glowing cyan Stele in the maze to unlock this secret."}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === "howto" && (
            <div className="space-y-2.5">
              {/* Detailed 1. How To Play & Points Economy Card */}
              <div className="eadf-card border-amber-500/45 p-3">
                <div className="flex items-start gap-3">
                  <img
                    src={WARDEN_PORTRAIT_ART}
                    alt="Shrine Warden & Dragon"
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 rounded-xl border border-amber-400/70 object-cover shadow"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="eadf-display font-black text-amber-300">
                      {language === "vi"
                        ? "1. Cách Chơi · Cách Kiếm Điểm (★) & Dùng Điểm Làm Gì?"
                        : language === "ja"
                          ? "1. 遊び方・スコア(★)の稼ぎ方と使い道"
                          : "1. How to Play, Earn Points (★) & Upgrade Economy"}
                    </h3>
                    <p className="mt-1 text-[11px] text-amber-100/85">
                      {language === "vi"
                        ? "Bước 1: Chọn Tướng, 4 Chiêu Thức [1–4] & 2 Vật Phẩm [5–6] trong Thánh Địa rồi bước vào Mê Cung. Bước 2: Phá hết Phong Ấn Lam (tới đứng gần trụ xanh) để mở pha Huyết Nguyệt, nhặt Trứng Rồng (1/1) & Bia Ký Ức dọc đường, rồi theo La Bàn Xanh tới Cổng Torii Thật!"
                        : "Step 1: Equip a Hero, 4 Combat Skills [1–4], and 2 Belt Items [5–6] before entering. Step 2: Shatter all Azure Seals to trigger Bloodmoon, grab the Dragon Egg (1/1), and follow the Emerald Compass to the True Torii Gate!"}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  <div className="eadf-hud border-cyan-500/35 p-2.5">
                    <p className="eadf-display font-black text-cyan-300">
                      {language === "vi" ? "★ CÁCH KIẾM ĐIỂM THÁNH ĐỊA" : "★ HOW TO EARN POINTS"}
                    </p>
                    <ul className="mt-1 space-y-0.5 text-[10.5px] text-amber-100/80">
                      <li>• {language === "vi" ? "Phá mỗi Phong Ấn Lam: +120★ (+ thưởng Thẻ)" : "Shatter each Azure Seal: +120★"}</li>
                      <li>• {language === "vi" ? "Nhặt Trứng Rồng & Trứng phụ: +250–280★" : "Claim Dragon Eggs: +250–280★"}</li>
                      <li>• {language === "vi" ? "Dầu đèn (+45★), Bùa (+70★), Bia Ký Ức (+120★)" : "Pickups & Lore Stele: +45 to +120★"}</li>
                      <li>• {language === "vi" ? "Thoát Cổng Torii & Thắng Boss: +400–1200★" : "Clear Stage & Boss Duels: +400–1200★"}</li>
                    </ul>
                  </div>

                  <div className="eadf-hud border-emerald-500/35 p-2.5">
                    <p className="eadf-display font-black text-emerald-300">
                      {language === "vi" ? "🥚 DÙNG ĐIỂM & TRỨNG NÂNG CẤP LÀM GÌ?" : "🥚 SPENDING POINTS & UPGRADE EGGS"}
                    </p>
                    <ul className="mt-1 space-y-0.5 text-[10.5px] text-amber-100/80">
                      <li>• {language === "vi" ? "Mở khóa trong 100 Chiêu Thức 2D (từ 120★)" : "Unlock any of the 100 2D Skills (120★+)"}</li>
                      <li>• {language === "vi" ? "Đổi 400★ → 1 Trứng Nâng Cấp (🥚)" : "Convert 400★ → 1 Upgrade Egg (🥚)"}</li>
                      <li>• {language === "vi" ? "Dùng Trứng (🥚) nâng Chiêu, Tướng & Cổ Vật Lv.1→5" : "Use Eggs (🥚) to upgrade Skills/Heroes/Relics Lv.1→5"}</li>
                      <li>• {language === "vi" ? "Mở 6 Nhân Vật, mua Vật Phẩm [5–6] & Ghép Trứng 10★" : "Unlock 6 Heroes, Belt Items & Fuse 10★ Dragons"}</li>
                    </ul>
                  </div>
                </div>

                <div className="eadf-hud mt-2 border-amber-500/35 p-2.5">
                  <p className="eadf-display font-black text-amber-300">
                    {language === "vi"
                      ? "🏮 TRUYỆN KỲ ẢO ĐEN TỐI Á ĐÔNG 2D & 4 BÀI NHẠC TÙY CHỌN"
                      : "🏮 EAST ASIAN DARK FANTASY 2D CHRONICLE & 4 SELECTABLE TRACKS"}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-amber-100/85">
                    {language === "vi"
                      ? "Mỗi màn mở ra một quyển truyện Kỳ Ảo Đen Tối Á Đông 2D gồm 8 trang tự lật rảnh tay ở góc màn hình. Bạn có thể tùy chọn 4 bản nhạc thư giãn Á Đông (Thiền Miếu Đêm Mưa, Trúc Lâm, Huyết Nguyệt, Long Đàm) ngay trên giao diện."
                      : "Every floor unfolds an 8-page East Asian Dark Fantasy 2D scroll that auto-flips hands-free, paired with 4 selectable relaxing Koto/Shakuhachi ambient music tracks."}
                  </p>
                </div>
              </div>

              {/* Painted 2D Bestiary Trio */}
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="eadf-card overflow-hidden border-rose-500/40">
                  <img
                    src={ONI_BESTIARY_ART}
                    alt="Blind Oni"
                    className="h-28 w-full object-cover object-top"
                  />
                  <div className="p-2.5">
                    <p className="eadf-display font-black text-rose-300">Blind Oni</p>
                    <p className="mt-1 text-[11px] text-amber-100/80">
                      {language === "vi"
                        ? "Mù nhưng thính tiếng bước chạy & Bẫy Xương. Giữ NÍN THỞ (Space) hoặc dùng Hàn Băng [X] để đóng băng."
                        : language === "ja"
                          ? "足音と骨罠に反応。潜伏(Space)か氷結[X]で無力化。"
                          : "Hunts sprint noise & Bone Traps. Hold HIDE (Space) or cast Frost [X] to freeze."}
                    </p>
                  </div>
                </div>
                <div className="eadf-card overflow-hidden border-purple-500/40">
                  <img
                    src={WITCH_BESTIARY_ART}
                    alt="Shrine Witch"
                    className="h-28 w-full object-cover object-top"
                  />
                  <div className="p-2.5">
                    <p className="eadf-display font-black text-purple-300">Shrine Witch</p>
                    <p className="mt-1 text-[11px] text-amber-100/80">
                      {language === "vi"
                        ? "Rọi đèn trúng lâu sẽ nguyền tắt đèn! Tắt đèn (L), dùng Lửa Rồng [Z] giải nguyền hoặc Hợp Kích [R]."
                        : language === "ja"
                          ? "ライト照射で消灯呪い！龍炎光[Z]や双龍奥義[R]で解呪可能。"
                          : "Curses your flashlight if lit! Cast Flare [Z] or Twin Ult [R] to dispel."}
                    </p>
                  </div>
                </div>
                <div className="eadf-card overflow-hidden border-cyan-500/40">
                  <img
                    src={shadowCutinArt}
                    alt="Weeping Shadow"
                    className="h-28 w-full object-cover object-center"
                  />
                  <div className="p-2.5">
                    <p className="eadf-display font-black text-cyan-300">Weeping Shadow</p>
                    <p className="mt-1 text-[11px] text-amber-100/80">
                      {language === "vi"
                        ? "Lao nhanh trong bóng tối, nhưng sẽ ĐÓNG BĂNG khi lọt vào chùm đèn pin! Dùng Lửa Rồng [Z] tăng +60% tầm chiếu."
                        : language === "ja"
                          ? "暗闇で高速追跡、ライトで即停止！龍炎光[Z]で照射距離+60%。"
                          : "Sprints in dark, freezes inside your beam! Flare [Z] expands beam range +60%."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="eadf-card border-sky-500/35 p-3">
                <h3 className="eadf-display font-black text-sky-300">
                  {language === "vi"
                    ? "2. Phong Ấn Xanh, Trứng 1/1 & Boss Cổng Torii (5 Tuyệt Kỹ)"
                    : language === "ja"
                      ? "2. 青封印・龍卵(1/1)・鳥居ボス決戦(5スキル)"
                      : "2. Blue Seals, Floor Egg (1/1) & 5-Skill Boss Duel"}
                </h3>
                <p className="mt-1 text-[11px] text-amber-100/80">
                  {language === "vi"
                    ? "Phá hết Phong Ấn Xanh để mở Pha Huyết Nguyệt → theo La bàn Xanh tới Cổng Torii Thật (tránh Cổng Ảo Ảnh Đỏ). Vào Đấu Boss: kết hợp Long Kích [Space], Khiên Đỡ [E] khi Boss tụ Vòng Vàng-Đỏ, Hỏa Diễm Ấn [Q] đốt 3 lượt, Hộ Mệnh [F] hồi 22% HP và Song Long Tuyệt Kỹ [R]!"
                    : language === "ja"
                      ? "青封印全破壊で紅月発動→緑羅針盤で真鳥居へ。ボス戦は龍撃[Space]・パリィ[E]・龍炎印[Q]・守護[F]・奥義[R]で連撃を繋げ！"
                      : "Shatter all Blue Seals to trigger Bloodmoon → reach Emerald Torii. In Boss Duel, chain Strike [Space], Parry [E], Inferno Burn [Q], Wyrm Guard [F], and Ult [R]!"}
                </p>
              </div>
            </div>
          )}

          {tab === "evolution" && (
            <div className="space-y-3">
              <div className="eadf-card border-emerald-500/35 p-3">
                <p className="eadf-display font-bold text-emerald-300">
                  {language === "vi"
                    ? "Mỗi cấp Sao (1★ → 10★) đều tiến hóa ngoại hình 2D & 3D rực rỡ hơn!"
                    : language === "ja"
                      ? "星レベル1★〜10★ごとに2D・3D見た目が毎回進化！"
                      : "Every single star (1★ → 10★) unlocks a visible visual & luminous upgrade!"}
                </p>
                <p className="mt-1 text-[11px] text-amber-100/80">
                  {language === "vi"
                    ? "Bạn có thể thu thập đủ 100 loài Rồng thuộc 10 Tộc, và dùng Đài Kết Hợp Trứng: (1) Ghép 2 Trứng giống nhau để thăng +1★ ngay lập tức, hoặc (2) Ghép 2 loài khác nhau + 1 Trứng Kho để lai tạo ra loài Rồng bậc cao hơn!"
                    : language === "ja"
                      ? "全100種の龍卵を集め、合成祭壇で同種昇格(+1★)または異種交配で上位の新たな守護龍を解放できます！"
                      : "Collect 100 Dragon Species across 10 Clans! Use the Egg Fusion Altar to (1) Ascend +1★ with a matching egg, or (2) Cross-breed two distinct species to discover higher-tier Dragons!"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                  <div
                    key={star}
                    className="eadf-hud flex flex-col items-center p-2 text-center"
                  >
                    <DragonCompanionArtwork
                      species={sampleSpecies}
                      star={star}
                      size={54}
                    />
                    <span className="mt-1 text-[10px] font-black text-amber-300">
                      {star}★
                    </span>
                    <span className="line-clamp-1 text-[9px] text-amber-100/80">
                      {getDragonEvolutionName(star, language)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Exit Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-amber-500/25 pt-2.5">
          <span className="text-[11px] font-semibold text-amber-200/70">
            {language === "vi" ? "Bấm ESC hoặc nút Thoát ra để quay lại" : "Press ESC or Exit to return"}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="eadf-btn-gold min-h-[44px] whitespace-nowrap px-5 py-2 text-xs font-black uppercase tracking-wider"
          >
            {language === "vi" ? "← Thoát ra (Đóng)" : language === "ja" ? "← 閉じる" : "← Exit & Return"}
          </button>
        </div>
      </div>
    </div>
  );
};
