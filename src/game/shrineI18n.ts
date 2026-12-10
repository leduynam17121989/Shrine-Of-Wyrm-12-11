import type { AppLanguage } from "./shrineTypes";

export interface ShrineUiDictionary {
  titleMain: string;
  titleSub: string;
  startBtn: string;
  continueBtn: string;
  pendingBtn: string;
  backToStudio: string;
  floorLabel: string;
  sealsLabel: string;
  crimsonAlert: string;
  timerLabel: string;
  talismanCount: string;
  oilLabel: string;
  staminaLabel: string;
  breathLabel: string;
  scoreLabel: string;
  eggFound: string;
  eggMissing: string;
  btnRun: string;
  btnHide: string;
  btnLight: string;
  btnPause: string;
  cameraTopDown: string;
  cameraStandard: string;
  cameraWide: string;
  cameraTactical: string;
  mazeAuto: string;
  mazeMedium: string;
  mazeMega: string;
  startFloorLabel: string;
  mazeSizeLabel: string;
  cameraViewLabel: string;
  pauseTitle: string;
  resumeBtn: string;
  restartFloorBtn: string;
  exitMenuBtn: string;
  volumeLabel: string;
  muteLabel: string;
  languageLabel: string;
  altarAccept: string;
  altarDecline: string;
  sanctuaryTitle: string;
  sanctuaryWinSub: string;
  sanctuaryLoseSub: string;
  openSanctuaryBtn: string;
  nextFloorBtn: string;
  eggsBankLabel: string;
  companionSelectLabel: string;
  caughtTitle: string;
  timeoutTitle: string;
  caughtSub: string;
  timeoutSub: string;
  reviveAdBtn: string;
  rescueEggsAdBtn: string;
  doubleClearAdBtn: string;
  preRunBlessingBtn: string;
  mysteryEggBtn: string;
  batteryAdBtn: string;
  radarAdBtn: string;
  retryFloorOne: string;
  minimapTitle: string;
  legendPlayer: string;
  legendSeal: string;
  legendEgg: string;
  legendGate: string;
  controlDesktopHint: string;
  controlMobileHint: string;
  questBreakSeals: string;
  questEscapeTorii: string;
  msgSealBreaking: string;
  msgSealPicked: string;
  msgCrimsonOpen: string;
  msgFakeGate: string;
  msgEggPicked: string;
  msgEggExtra: string;
  msgOilPicked: string;
  msgTalismanPicked: string;
  msgTalismanSaved: string;
  msgWitchCurse: string;
  msgBoneTrap: string;
  msgAltarBless: string;
  msgAltarCurse: string;
  msgAltarDeclined: string;
  msgSkillUsed: string;
  msgNeedSeals: string;
  btnDecoy: string;
  btnDash: string;
  btnFrost: string;
  btnFlare: string;
  btnBreach: string;
  btnUlt: string;
  msgDecoyThrown: string;
  msgDecoyPicked: string;
  msgLorePicked: string;
  msgAlcoveHide: string;
  msgDashUsed: string;
  msgFrostUsed: string;
  msgFlareUsed: string;
  msgWallBreached: string;
  msgNoBreachWall: string;
  msgWarpUsed: string;
  msgUltUsed: string;
}

export const SHRINE_UI_TEXT: Record<AppLanguage, ShrineUiDictionary> = {
  vi: {
    titleMain: "SHRINE OF WYRM",
    titleSub: "Giải Phong Ấn · Tìm Trứng Rồng (1/1) · Đấu Boss Cổng Torii",
    startBtn: "BẮT ĐẦU MÊ CUNG",
    continueBtn: "TIẾP TỤC TẦNG",
    pendingBtn: "TIẾN VÀO TẦNG TIẾP THEO",
    backToStudio: "← URP Studio",
    floorLabel: "TẦNG",
    sealsLabel: "PHONG ẤN",
    crimsonAlert: "HUYẾT NGUYỆT · TÌM CỔNG XANH",
    timerLabel: "THỜI GIAN",
    talismanCount: "BÙA HỘ THÂN",
    oilLabel: "DẦU ĐÈN",
    staminaLabel: "THỂ LỰC",
    breathLabel: "HƠI THỞ",
    scoreLabel: "ĐIỂM",
    eggFound: "Trứng 1/1 (+25% Rồng)",
    eggMissing: "Trứng 0/1",
    btnRun: "CHẠY",
    btnHide: "NÍN THỞ",
    btnLight: "ĐÈN",
    btnPause: "TẠM DỪNG",
    cameraTopDown: "Trên Cao",
    cameraStandard: "Cân Bằng",
    cameraWide: "Góc Rộng",
    cameraTactical: "Toàn Cảnh",
    mazeAuto: "Tự động",
    mazeMedium: "Trung (51)",
    mazeMega: "Siêu lớn (101)",
    startFloorLabel: "Tầng bắt đầu",
    mazeSizeLabel: "Cỡ mê cung",
    cameraViewLabel: "Camera",
    pauseTitle: "TẠM DỪNG MÊ CUNG",
    resumeBtn: "Tiếp tục chơi",
    restartFloorBtn: "Chơi lại tầng này",
    exitMenuBtn: "Thoát về Menu",
    volumeLabel: "Âm lượng",
    muteLabel: "Âm thanh",
    languageLabel: "Ngôn ngữ",
    altarAccept: "CHẤP NHẬN KHẾ ƯỚC",
    altarDecline: "BỎ QUA BÀN THỜ",
    sanctuaryTitle: "THÁNH ĐỊA NÂNG CẤP",
    sanctuaryWinSub: "Thắng Boss! Rồng nhận +1★ vĩnh viễn.",
    sanctuaryLoseSub: "Rồng thua Boss — Vẫn qua màn nhưng 0★. Nâng cấp để phục hận!",
    openSanctuaryBtn: "VÀO THÁNH ĐỊA NÂNG CẤP",
    nextFloorBtn: "TIẾN VÀO TẦNG TIẾP THEO",
    eggsBankLabel: "TRỨNG NÂNG CẤP",
    companionSelectLabel: "Chọn Rồng Đồng Hành (1–10★)",
    caughtTitle: "BỊ YÊU QUÁI BẮT GIỮ",
    timeoutTitle: "HẾT THỜI GIAN MÊ CUNG",
    caughtSub: "Hết Bùa Hộ Thân! Bạn có thể xem QC để Hồi Sinh tại chỗ giữ nguyên tiến độ.",
    timeoutSub: "Đồng hồ đã điểm 0 trước khi chạm Cổng Torii.",
    reviveAdBtn: "HỒI SINH TẠI CHỖ (QC MIỄN PHÍ)",
    rescueEggsAdBtn: "CỨU TRỨNG VỀ THÁNH ĐỊA (QC)",
    doubleClearAdBtn: "XEM QC NHẬN +2 TRỨNG & +500Đ",
    preRunBlessingBtn: "PHÚC LÀNH ĐẦU VÁN (QC: +1 BÙA & RADAR)",
    mysteryEggBtn: "TRỨNG BÍ ẨN (QC: +1 TRỨNG)",
    batteryAdBtn: "NẠP 100% DẦU (QC)",
    radarAdBtn: "RADAR TẦNG (QC)",
    retryFloorOne: "THỬ LẠI TỪ TẦNG 1",
    minimapTitle: "BẢN ĐỒ",
    legendPlayer: "Bạn",
    legendSeal: "Ấn",
    legendEgg: "Trứng",
    legendGate: "Cổng",
    controlDesktopHint:
      "WASD Di chuyển · Shift Chạy · Space Nín thở · C Lướt · X Hàn Băng · Z Lửa Rồng · B Phá Tường · E Kỹ năng · R Hợp Kích · Q Chuông",
    controlMobileHint:
      "Joystick Trái · Phải: 5 Chiêu Thức + Phá Tường + Chuông · Đấu Boss: 5 Tuyệt Kỹ",
    questBreakSeals: "Phá {n} Phong Ấn Xanh còn lại",
    questEscapeTorii: "Chạy ngay tới Cổng Torii Xanh!",
    msgSealBreaking: "Đang giải Phong Ấn...",
    msgSealPicked: "Đã phá 1 Phong Ấn Xanh! Quái quanh đây bị choáng!",
    msgCrimsonOpen: "HUYẾT NGUYỆT MỞ! Chạy đến Cổng Torii Xanh!",
    msgFakeGate: "Cổng Ảo Ảnh vỡ tan! Blind Oni đang lao tới!",
    msgEggPicked: "Nhặt được Trứng Rồng 1/1 (+25% Sức mạnh Boss)!",
    msgEggExtra: "Đã đủ Trứng tầng (1/1) — Quy đổi thành +1 Bùa & +250đ!",
    msgOilPicked: "Bổ sung +45% Dầu đèn!",
    msgTalismanPicked: "Nhặt Bùa Hộ Thân (+1 lá chắn)!",
    msgTalismanSaved: "Bùa Hộ Thân đã vỡ đỡ đòn thay bạn! (2.8s Khiên)",
    msgWitchCurse: "Shrine Witch nguyền tắt đèn pin!",
    msgBoneTrap: "Đạp Bẫy Xương! Blind Oni đang lao tới!",
    msgAltarBless: "Khế ước Bàn Thờ thành công!",
    msgAltarCurse: "Lời nguyền Bàn Thờ kích hoạt!",
    msgAltarDeclined: "Bạn lặng lẽ rời khỏi Bàn Thờ.",
    msgSkillUsed: "Kích hoạt Tuyệt Kỹ Rồng Hộ Mệnh!",
    msgNeedSeals: "Cổng Torii đang khóa! Hãy phá hết Phong Ấn Xanh trước!",
    btnDecoy: "CHUÔNG",
    btnDash: "LƯỚT",
    btnFrost: "HÀN BĂNG",
    btnFlare: "LỬA RỒNG",
    btnBreach: "PHÁ TƯỜNG",
    btnUlt: "HỢP KÍCH",
    msgDecoyThrown: "Rung Chuông Dụ Quái! Blind Oni đang bị hút về tiếng chuông!",
    msgDecoyPicked: "Nhặt Chuông Dụ Quái (+1 lượt ném Q)!",
    msgLorePicked: "Giải mã Bia Đá Ký Ức! (+120đ & +3% Tri Thức Rồng)",
    msgAlcoveHide: "Đang ẩn mình trong Tủ Thánh — Quái không thể phát hiện!",
    msgDashUsed: "Lướt Ảnh! Né đòn & tăng tốc tức thời!",
    msgFrostUsed: "HÀN BĂNG ẤN! Đóng băng yêu quái trong 11.5m (-15% Dầu)!",
    msgFlareUsed: "LỬA RỒNG CHIẾU! Giải nguyền, mở Radar & x1.6 tầm đèn!",
    msgWallBreached: "PHÁ TƯỜNG XUYÊN LỐI! Mở đường tắt mới (+45đ)!",
    msgNoBreachWall: "Hãy đứng sát và hướng mặt vào tường bên trong để Phá Tường!",
    msgWarpUsed: "CỔNG DỊCH CHUYỂN! Vượt không gian xuyên mê cung!",
    msgUltUsed: "SONG LONG HỢP KÍCH! Choáng quái 18m · Giải nguyền · +25% Dầu!",
  },
  en: {
    titleMain: "SHRINE OF WYRM",
    titleSub: "Shatter Seals · Claim Floor Egg (1/1) · Torii Boss Showdown",
    startBtn: "ENTER THE SHRINE",
    continueBtn: "CONTINUE FLOOR",
    pendingBtn: "ADVANCE TO NEXT FLOOR",
    backToStudio: "← URP Studio",
    floorLabel: "FLOOR",
    sealsLabel: "SEALS",
    crimsonAlert: "BLOOD MOON · SEEK GREEN TORII",
    timerLabel: "TIMER",
    talismanCount: "TALISMANS",
    oilLabel: "OIL",
    staminaLabel: "STAMINA",
    breathLabel: "BREATH",
    scoreLabel: "SCORE",
    eggFound: "Egg 1/1 (+25% Dragon)",
    eggMissing: "Egg 0/1",
    btnRun: "RUN",
    btnHide: "HIDE",
    btnLight: "LIGHT",
    btnPause: "PAUSE",
    cameraTopDown: "Top-Down",
    cameraStandard: "Standard",
    cameraWide: "Wide",
    cameraTactical: "Tactical",
    mazeAuto: "Auto",
    mazeMedium: "Medium (51)",
    mazeMega: "Mega (101)",
    startFloorLabel: "Start Floor",
    mazeSizeLabel: "Maze Size",
    cameraViewLabel: "Camera",
    pauseTitle: "SHRINE PAUSED",
    resumeBtn: "Resume Run",
    restartFloorBtn: "Restart Floor",
    exitMenuBtn: "Exit to Menu",
    volumeLabel: "Volume",
    muteLabel: "Audio",
    languageLabel: "Language",
    altarAccept: "ACCEPT PACT",
    altarDecline: "STEP AWAY",
    sanctuaryTitle: "WYRM SANCTUARY",
    sanctuaryWinSub: "Boss defeated! Dragon gained +1★ permanently.",
    sanctuaryLoseSub: "Dragon fell — Stage cleared with 0★. Upgrade for next floor!",
    openSanctuaryBtn: "OPEN SANCTUARY UPGRADES",
    nextFloorBtn: "ADVANCE TO NEXT FLOOR",
    eggsBankLabel: "BANKED EGGS",
    companionSelectLabel: "Select Dragon Companion (1–10★)",
    caughtTitle: "CAUGHT IN THE SHRINE",
    timeoutTitle: "TIME EXPIRED",
    caughtSub: "Out of Talismans! Watch an ad to Revive in place keeping floor & seals.",
    timeoutSub: "The timer hit zero before reaching the True Torii Gate.",
    reviveAdBtn: "REVIVE IN PLACE (UNLIMITED AD)",
    rescueEggsAdBtn: "RESCUE LOST EGGS (AD)",
    doubleClearAdBtn: "WATCH AD (+2 EGGS & +500 PTS)",
    preRunBlessingBtn: "PRE-RUN BLESSING (AD: +1 TALISMAN & RADAR)",
    mysteryEggBtn: "MYSTERY EGG (AD: +1 EGG)",
    batteryAdBtn: "REFILL OIL 100% (AD)",
    radarAdBtn: "FLOOR RADAR (AD)",
    retryFloorOne: "RETRY FLOOR 1",
    minimapTitle: "MINIMAP",
    legendPlayer: "You",
    legendSeal: "Seal",
    legendEgg: "Egg",
    legendGate: "Gate",
    controlDesktopHint:
      "WASD Move · Shift Run · Space Hide · C Dash · X Frost · Z Flare · B Breach Wall · E Skill · R Ult · Q Bell",
    controlMobileHint:
      "Left Stick · Right: 5 Skills + Wall Breach + Bell · Boss Duel: 5 Skills",
    questBreakSeals: "Break {n} remaining Blue Seals",
    questEscapeTorii: "Escape through Emerald Torii!",
    msgSealBreaking: "Breaking Spirit Seal...",
    msgSealPicked: "Blue Seal shattered! Nearby foes stunned!",
    msgCrimsonOpen: "BLOOD MOON RISES! Head to Green Torii!",
    msgFakeGate: "Mirage Gate shattered! Blind Oni alerted!",
    msgEggPicked: "Dragon Egg claimed 1/1 (+25% Boss ATK)!",
    msgEggExtra: "Floor Egg quota 1/1 full — converted to +1 Talisman & +250 pts!",
    msgOilPicked: "Refilled +45% Lantern Oil!",
    msgTalismanPicked: "Ward Talisman acquired (+1 shield)!",
    msgTalismanSaved: "Talisman shattered to save you! (2.8s Shield)",
    msgWitchCurse: "Shrine Witch cursed your flashlight!",
    msgBoneTrap: "Bone Trap snapped! Blind Oni alerted!",
    msgAltarBless: "Cursed Altar pact sealed!",
    msgAltarCurse: "Altar curse triggered!",
    msgAltarDeclined: "Stepped away from the Altar.",
    msgSkillUsed: "Dragon Skill Unleashed!",
    msgNeedSeals: "Torii Gate sealed! Break all Blue Seals first!",
    btnDecoy: "BELL",
    btnDash: "DASH",
    btnFrost: "FROST",
    btnFlare: "FLARE",
    btnBreach: "BREACH",
    btnUlt: "WYRM ULT",
    msgDecoyThrown: "Decoy Bell rung! Luring nearby Stalkers away!",
    msgDecoyPicked: "Found Spirit Decoy Bell (+1 Q throw)!",
    msgLorePicked: "Memory Stele deciphered! (+120 pts & +3% Wyrm Wisdom)",
    msgAlcoveHide: "Concealed inside Shrine Alcove — Monsters pass right by!",
    msgDashUsed: "Shadow Dash! Brief evasion & corridor burst!",
    msgFrostUsed: "FROST NOVA! All Stalkers within 11.5m frozen (-15% Oil)!",
    msgFlareUsed: "WYRM FLARE! Curse cleared, Radar revealed & +60% Beam Range!",
    msgWallBreached: "WALL BREACHED! Shortcut carved through masonry (+45 pts)!",
    msgNoBreachWall: "Face an interior maze wall directly ahead to Breach!",
    msgWarpUsed: "SHRINE WARP! Teleported across the labyrinth!",
    msgUltUsed: "TWIN WYRM RESONANCE! 18m Stun · Curse Cleared · +25% Oil!",
  },
  ja: {
    titleMain: "SHRINE OF WYRM",
    titleSub: "封印解除 · 龍卵(1/1) · 鳥居ボス決戦",
    startBtn: "迷宮へ入る",
    continueBtn: "階層を続ける",
    pendingBtn: "次の階層へ進む",
    backToStudio: "← URP Studio",
    floorLabel: "階層",
    sealsLabel: "封印",
    crimsonAlert: "紅月発動・緑の鳥居へ",
    timerLabel: "残り時間",
    talismanCount: "護符",
    oilLabel: "灯油",
    staminaLabel: "スタミナ",
    breathLabel: "息ゲージ",
    scoreLabel: "スコア",
    eggFound: "龍卵 1/1 (+25%)",
    eggMissing: "龍卵 0/1",
    btnRun: "走る",
    btnHide: "潜伏",
    btnLight: "灯火",
    btnPause: "停止",
    cameraTopDown: "見下ろし",
    cameraStandard: "標準",
    cameraWide: "広角",
    cameraTactical: "戦術",
    mazeAuto: "自動",
    mazeMedium: "中型 (51)",
    mazeMega: "超大型 (101)",
    startFloorLabel: "開始階層",
    mazeSizeLabel: "迷宮サイズ",
    cameraViewLabel: "カメラ",
    pauseTitle: "一時停止",
    resumeBtn: "再開する",
    restartFloorBtn: "やり直す",
    exitMenuBtn: "メニューへ戻る",
    volumeLabel: "音量",
    muteLabel: "音声",
    languageLabel: "言語",
    altarAccept: "契約を結ぶ",
    altarDecline: "立ち去る",
    sanctuaryTitle: "龍神の聖域",
    sanctuaryWinSub: "ボス撃破！守護龍が永続で +1★ 成長しました。",
    sanctuaryLoseSub: "敗北しましたが鳥居を突破 (0★)。強化して次へ進もう！",
    openSanctuaryBtn: "聖域で強化する",
    nextFloorBtn: "次の階層へ進む",
    eggsBankLabel: "所持龍卵",
    companionSelectLabel: "守護龍を選択 (1–10★)",
    caughtTitle: "闇に捕らわれた",
    timeoutTitle: "時間切れ",
    caughtSub: "護符が尽きました！広告で進行状況のままその場復活できます。",
    timeoutSub: "制限時間内に真の鳥居へ辿り着けませんでした。",
    reviveAdBtn: "その場復活 (無制限広告)",
    rescueEggsAdBtn: "龍卵を救出する (広告)",
    doubleClearAdBtn: "広告で +2 卵 & +500点",
    preRunBlessingBtn: "開始加護 (広告: 護符+1 & レーダー)",
    mysteryEggBtn: "神秘の卵 (広告: +1 卵)",
    batteryAdBtn: "灯油100%補充 (広告)",
    radarAdBtn: "フロアレーダー (広告)",
    retryFloorOne: "第1層から再挑戦",
    minimapTitle: "マップ",
    legendPlayer: "自分",
    legendSeal: "封印",
    legendEgg: "龍卵",
    legendGate: "鳥居",
    controlDesktopHint:
      "WASD 移動 · Shift 走る · Space 潜伏 · C 疾走 · X 氷結 · Z 龍炎光 · B 破壁 · E スキル · R 奥義 · Q 鈴",
    controlMobileHint:
      "左スティック移動 · 右ボタン：5スキル+破壁+鈴 · ボス戦：5戦術",
    questBreakSeals: "青封印を残り {n} 個解除せよ",
    questEscapeTorii: "緑の鳥居へ急げ！",
    msgSealBreaking: "封印解除中...",
    msgSealPicked: "青封印を破壊！周囲の敵を怯ませた！",
    msgCrimsonOpen: "紅月到来！緑の鳥居へ向かえ！",
    msgFakeGate: "偽鳥居が砕けた！オニが迫る！",
    msgEggPicked: "龍卵獲得 1/1（ボス戦 +25% 強化）！",
    msgEggExtra: "龍卵上限(1/1)のため護符+1＆250点に変換！",
    msgOilPicked: "灯油 +45% 補充！",
    msgTalismanPicked: "護符を入手！",
    msgTalismanSaved: "護符が身代わりになった！(2.8秒無敵)",
    msgWitchCurse: "呪術師にライトを封印された！",
    msgBoneTrap: "骨罠発動！オニが接近中！",
    msgAltarBless: "祭壇の契約が完了した！",
    msgAltarCurse: "祭壇の代償が発動した！",
    msgAltarDeclined: "祭壇から離れた。",
    msgSkillUsed: "守護龍スキル発動！",
    msgNeedSeals: "鳥居は封印中！先に青封印を全て解け！",
    btnDecoy: "鈴",
    btnDash: "疾走",
    btnFrost: "氷結",
    btnFlare: "龍炎光",
    btnBreach: "破壁",
    btnUlt: "双龍奥義",
    msgDecoyThrown: "囮の鈴を鳴らした！妖怪を引き寄せている！",
    msgDecoyPicked: "囮の鈴を入手 (+1回)！",
    msgLorePicked: "記憶の石碑を解読！(+120点 & 永続攻撃+3%)",
    msgAlcoveHide: "社の隠れ戸に潜伏中 — 敵に見つからない！",
    msgDashUsed: "影疾走！瞬間回避＆高速移動！",
    msgFrostUsed: "氷結印発動！周囲11.5mの敵を凍結（灯油-15%）！",
    msgFlareUsed: "龍炎光発動！呪い解除＆レーダー開示＆照射範囲+60%！",
    msgWallBreached: "破壁成功！迷宮に新たな抜け道を開いた (+45点)！",
    msgNoBreachWall: "破壁するには内壁を正面にしてください！",
    msgWarpUsed: "転移門発動！迷宮の反対側へ瞬間移動！",
    msgUltUsed: "双龍共鳴奥義！18mスタン・呪い解除・灯油+25%！",
  },
};
