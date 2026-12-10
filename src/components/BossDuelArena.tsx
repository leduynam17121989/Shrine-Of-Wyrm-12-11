import React, { useEffect, useRef } from "react";
import bossArenaBackdropUrl from "../assets/images/boss_arena_torii_backdrop_1796820977269.jpg";
import { getBossPortraitUrl } from "../game/shrineBossArt";
import { getPaintedDragonArtUrl } from "../game/shrineDragonArt";
import { DRAGON_EGG_SPECIES } from "../game/shrineProgression";
import type { BossArchetype, BossDuelState } from "../game/shrineTypes";

interface BossDuelArenaProps {
  duel: BossDuelState;
  onTapStrike: () => void;
}

interface FloatingNum {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  ttl: number;
  maxTtl: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  ttl: number;
  maxTtl: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  ttl: number;
  maxTtl: number;
}

interface SlashArc {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  ttl: number;
  maxTtl: number;
}

interface ProjectileOrb {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
  size: number;
  ttl: number;
  maxTtl: number;
}

const BOSS_PALETTE: Record<
  BossArchetype,
  { body: string; glow: string; dark: string }
> = {
  oni: { body: "#991b1b", glow: "#facc15", dark: "#450a0a" },
  kitsune: { body: "#ea580c", glow: "#fde68a", dark: "#431407" },
  tengu: { body: "#334155", glow: "#ef4444", dark: "#0f172a" },
  shogun: { body: "#1e293b", glow: "#eab308", dark: "#020617" },
  arachne: { body: "#581c87", glow: "#f472b6", dark: "#2e1065" },
  shinigami: { body: "#0f172a", glow: "#38bdf8", dark: "#020617" },
  hydra: { body: "#115e59", glow: "#4ade80", dark: "#042f2e" },
  eclipse: { body: "#312e81", glow: "#fb7185", dark: "#1e1b4b" },
};

export const BossDuelArena: React.FC<BossDuelArenaProps> = ({
  duel,
  onTapStrike,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragonImgRef = useRef<HTMLImageElement | null>(null);
  const bossImgRef = useRef<HTMLImageElement | null>(null);
  const backdropImgRef = useRef<HTMLImageElement | null>(null);
  const duelRef = useRef(duel);
  duelRef.current = duel;

  const fxRef = useRef<{
    nums: FloatingNum[];
    sparks: Spark[];
    waves: Shockwave[];
    slashes: SlashArc[];
    orbs: ProjectileOrb[];
    lastSeq: number;
    dragonFlash: number;
    bossFlash: number;
    dragonLunge: number;
    bossLunge: number;
    parryShieldFlash: number;
    ultBeamFlash: number;
    shake: number;
  }>({
    nums: [],
    sparks: [],
    waves: [],
    slashes: [],
    orbs: [],
    lastSeq: 0,
    dragonFlash: 0,
    bossFlash: 0,
    dragonLunge: 0,
    bossLunge: 0,
    parryShieldFlash: 0,
    ultBeamFlash: 0,
    shake: 0,
  });

  useEffect(() => {
    const bg = new Image();
    bg.src = bossArenaBackdropUrl;
    backdropImgRef.current = bg;
  }, []);

  useEffect(() => {
    const img = new Image();
    img.src = getPaintedDragonArtUrl(duel.speciesId, duel.dragonStarBefore);
    dragonImgRef.current = img;
  }, [duel.speciesId, duel.dragonStarBefore]);

  useEffect(() => {
    const img = new Image();
    img.src = getBossPortraitUrl(duel.archetype);
    bossImgRef.current = img;
  }, [duel.archetype]);

  useEffect(() => {
    if (duel.hitSeq === fxRef.current.lastSeq) return;
    fxRef.current.lastSeq = duel.hitSeq;

    const sp =
      DRAGON_EGG_SPECIES.find((d) => d.id === duel.speciesId) ??
      DRAGON_EGG_SPECIES[0];
    const isUltimate = duel.lastHitKind === "ultimate";
    const isBurst = duel.lastHitKind === "burst";
    const isBurn = duel.lastHitKind === "burn";
    const isHeal = duel.lastHitKind === "heal";
    const isParry = duel.lastHitKind === "parry";
    const isParryBash = duel.lastHitKind === "parry_miss";
    const isHeavy = duel.lastHitKind === "heavy_boss";
    const isDragon = duel.lastHitTarget === "boss";
    const sx = isHeal ? 135 : isDragon ? 135 : 415;
    const sy = 142;
    const tx = isHeal ? 135 : isDragon ? 415 : 135;
    const ty = isHeal ? 142 : isDragon ? 140 : 148;
    const color = isUltimate
      ? "#c084fc"
      : isBurn
        ? "#fb923c"
        : isHeal
          ? "#34d399"
          : isParry
            ? "#38bdf8"
            : isParryBash
              ? "#7dd3fc"
              : isBurst
                ? "#fde047"
                : isDragon
                  ? sp.hex
                  : isHeavy
                    ? "#fb7185"
                    : "#f43f5e";

    if (isHeal) {
      fxRef.current.parryShieldFlash = 0.72;
      fxRef.current.shake = 3;
    } else if (isDragon) {
      fxRef.current.bossFlash = isUltimate ? 0.55 : isBurst || isParry || isBurn ? 0.42 : 0.16;
      fxRef.current.dragonLunge = isUltimate ? 42 : isBurst || isParry || isBurn ? 28 : 16;
      if (isParry) fxRef.current.parryShieldFlash = 0.55;
      if (isUltimate) fxRef.current.ultBeamFlash = 0.65;
      fxRef.current.shake = isUltimate ? 17 : isBurst || isParry || isBurn ? 11 : 4.5;
    } else {
      fxRef.current.dragonFlash = isHeavy ? 0.4 : 0.22;
      fxRef.current.bossLunge = isHeavy ? 34 : 18;
      fxRef.current.shake = isHeavy ? 11 : 4.5;
    }

    if (!isHeal) {
      fxRef.current.orbs.push({
        fromX: sx,
        fromY: sy,
        toX: tx,
        toY: ty,
        color,
        size: isUltimate ? 16 : isBurst || isParry || isBurn ? 12 : 7,
        ttl: isUltimate ? 0.24 : 0.16,
        maxTtl: isUltimate ? 0.24 : 0.16,
      });

      fxRef.current.slashes.push({
        x: tx,
        y: ty,
        angle: isDragon ? -0.6 + Math.random() * 0.6 : 2.5 + Math.random() * 0.5,
        radius: isUltimate ? 84 : isBurst || isParry || isBurn ? 64 : 44,
        color,
        ttl: isUltimate ? 0.4 : 0.26,
        maxTtl: isUltimate ? 0.4 : 0.26,
      });
    }

    const prefix = isUltimate
      ? "WYRM ULT! "
      : isBurn
        ? "BURN! "
        : isHeal
          ? "GUARD + "
          : isParry
            ? "PARRY! "
            : isBurst
              ? "BURST! "
              : "";
    fxRef.current.nums.push({
      x: tx + (Math.random() - 0.5) * 20,
      y: ty - 38,
      vy: isUltimate ? -56 : -44,
      text: isHeal ? `${prefix}${duel.lastHitAmount}` : `${prefix}-${duel.lastHitAmount}`,
      color,
      scale: isUltimate ? 1.35 : isParry || isBurst || isBurn || isHeal ? 1.15 : 0.95,
      ttl: isUltimate ? 1.2 : 0.95,
      maxTtl: isUltimate ? 1.2 : 0.95,
    });

    fxRef.current.waves.push({
      x: tx,
      y: ty,
      radius: 10,
      maxRadius: isUltimate ? 170 : isBurst || isParry || isBurn || isHeal ? 132 : 62,
      color,
      ttl: isUltimate ? 0.6 : isBurst || isParry || isBurn || isHeal ? 0.46 : 0.28,
      maxTtl: isUltimate ? 0.6 : isBurst || isParry || isBurn || isHeal ? 0.46 : 0.28,
    });

    const count = isUltimate ? 38 : isBurst || isParry || isBurn || isHeal ? 26 : 12;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = (isUltimate ? 240 : isBurst || isBurn ? 180 : 95) * (0.5 + Math.random() * 0.8);
      fxRef.current.sparks.push({
        x: tx,
        y: ty,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: isUltimate ? 5 : isBurst || isBurn ? 4.2 : 2.6,
        color,
        ttl: isUltimate ? 0.58 : 0.45,
        maxTtl: isUltimate ? 0.58 : 0.45,
      });
    }
  }, [duel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;
      const d = duelRef.current;
      const fx = fxRef.current;

      if (fx.bossFlash > 0) fx.bossFlash = Math.max(0, fx.bossFlash - dt);
      if (fx.dragonFlash > 0) fx.dragonFlash = Math.max(0, fx.dragonFlash - dt);
      if (fx.parryShieldFlash > 0) fx.parryShieldFlash = Math.max(0, fx.parryShieldFlash - dt);
      if (fx.ultBeamFlash > 0) fx.ultBeamFlash = Math.max(0, fx.ultBeamFlash - dt);
      if (fx.dragonLunge > 0) fx.dragonLunge = Math.max(0, fx.dragonLunge - dt * 110);
      if (fx.bossLunge > 0) fx.bossLunge = Math.max(0, fx.bossLunge - dt * 110);
      if (fx.shake > 0) fx.shake = Math.max(0, fx.shake - dt * 28);

      const W = 560;
      const H = 250;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr;
        canvas.height = H * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.save();
      if (fx.shake > 0.2) {
        ctx.translate(
          (Math.random() - 0.5) * fx.shake,
          (Math.random() - 0.5) * fx.shake
        );
      }

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#090814");
      sky.addColorStop(0.65, "#1a1025");
      sky.addColorStop(1, "#0f172a");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      if (
        backdropImgRef.current &&
        backdropImgRef.current.complete &&
        backdropImgRef.current.naturalWidth > 0
      ) {
        ctx.save();
        ctx.globalAlpha = 0.44;
        ctx.drawImage(backdropImgRef.current, 0, 0, W, H);
        ctx.restore();
      }

      const moonGrad = ctx.createRadialGradient(280, 66, 8, 280, 66, 56);
      moonGrad.addColorStop(0, "rgba(251, 113, 133, 0.95)");
      moonGrad.addColorStop(0.55, "rgba(225, 29, 72, 0.48)");
      moonGrad.addColorStop(1, "rgba(225, 29, 72, 0)");
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(280, 66, 56, 0, Math.PI * 2);
      ctx.fill();

      // Torii Arena Pillars + Flickering 2D Flame Braziers
      ctx.fillStyle = "#291218";
      ctx.fillRect(216, 46, 12, 160);
      ctx.fillRect(332, 46, 12, 160);
      ctx.fillRect(194, 40, 172, 13);
      ctx.fillRect(204, 70, 152, 8);

      [222, 338].forEach((bx, idx) => {
        const flicker = Math.sin(t * 14 + idx * 2.1) * 2.5;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(bx - 10, 178, 20, 22);
        const fGrad = ctx.createRadialGradient(bx, 170, 2, bx, 168, 24 + flicker);
        fGrad.addColorStop(0, "rgba(254, 240, 138, 0.92)");
        fGrad.addColorStop(0.5, "rgba(249, 115, 22, 0.55)");
        fGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(bx, 170, 24 + flicker, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.ellipse(bx, 172 - flicker * 0.4, 5, 10 + flicker * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = "rgba(15, 20, 32, 0.86)";
      ctx.fillRect(0, 200, W, 50);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.42)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 200);
      ctx.lineTo(W, 200);
      ctx.stroke();

      const sp =
        DRAGON_EGG_SPECIES.find((item) => item.id === d.speciesId) ??
        DRAGON_EGG_SPECIES[0];
      const pal = BOSS_PALETTE[d.archetype];

      // Dragon Side (Left)
      const dragonX = 135 + fx.dragonLunge;
      const dragonY = 142 + Math.sin(t * 3.6) * 6;
      const strikeReady = d.strikeCooldown <= 0 && d.status === "fighting";
      const ultReady = d.wyrmUltGauge >= 100 && d.status === "fighting";
      const drAura = ctx.createRadialGradient(
        dragonX,
        dragonY,
        10,
        dragonX,
        dragonY,
        ultReady ? 92 : strikeReady ? 80 : 58
      );
      drAura.addColorStop(
        0,
        fx.dragonFlash > 0
          ? "rgba(244,63,94,0.68)"
          : d.dragonGuardActive
            ? "rgba(52,211,153,0.68)"
            : ultReady
              ? "rgba(192,132,252,0.72)"
              : strikeReady
                ? "rgba(250,204,21,0.52)"
                : `${sp.hex}48`
      );
      drAura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = drAura;
      ctx.beginPath();
      ctx.arc(dragonX, dragonY, ultReady ? 92 : strikeReady ? 80 : 58, 0, Math.PI * 2);
      ctx.fill();

      const dragonR = 52;
      ctx.save();
      ctx.beginPath();
      ctx.arc(dragonX, dragonY, dragonR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      if (
        dragonImgRef.current &&
        dragonImgRef.current.complete &&
        dragonImgRef.current.naturalWidth > 0
      ) {
        ctx.drawImage(
          dragonImgRef.current,
          dragonX - dragonR,
          dragonY - dragonR,
          dragonR * 2,
          dragonR * 2
        );
      } else {
        ctx.fillStyle = "#090d16";
        ctx.fillRect(dragonX - dragonR, dragonY - dragonR, dragonR * 2, dragonR * 2);
      }
      if (fx.dragonFlash > 0) {
        ctx.fillStyle = `rgba(244,63,94,${Math.min(0.6, fx.dragonFlash * 1.3)})`;
        ctx.fillRect(dragonX - dragonR, dragonY - dragonR, dragonR * 2, dragonR * 2);
      }
      ctx.restore();

      ctx.lineWidth = ultReady ? 4 : 3;
      ctx.strokeStyle =
        d.dragonGuardActive
          ? "#34d399"
          : ultReady
            ? "#fde047"
            : sp.hex;
      ctx.beginPath();
      ctx.arc(dragonX, dragonY, dragonR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Emerald Guardian Barrier Ring when Heal/Guard Active
      if (d.dragonGuardActive && d.status === "fighting") {
        ctx.save();
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(dragonX, dragonY, 64, t * 1.4, t * 1.4 + Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Parry Golden-Cyan Shield Dome when Parrying
      if (fx.parryShieldFlash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, fx.parryShieldFlash * 1.8);
        ctx.strokeStyle = d.dragonGuardActive ? "#34d399" : "#38bdf8";
        ctx.fillStyle = d.dragonGuardActive
          ? "rgba(52, 211, 153, 0.22)"
          : "rgba(56, 189, 248, 0.2)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(dragonX + 18, dragonY, 64, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      }

      // Boss Side (Right) — Real 2D Portrait Inside Framed Boss Medallion + Rage Aura
      const bossX = 415 - fx.bossLunge;
      const bossY = 136 + Math.sin(t * 3.0) * 5;
      const bossLowHp = d.bossHp / Math.max(1, d.bossMaxHp) < 0.35 && d.status === "fighting";
      const bossAuraR = bossLowHp ? 94 + Math.sin(t * 9) * 8 : 78;
      const bossAura = ctx.createRadialGradient(bossX, bossY, 14, bossX, bossY, bossAuraR);
      bossAura.addColorStop(
        0,
        fx.bossFlash > 0
          ? "rgba(255,255,255,0.75)"
          : d.bossBurnTurns > 0
            ? "rgba(249,115,22,0.72)"
            : bossLowHp
              ? "rgba(244,63,94,0.68)"
              : `${pal.glow}55`
      );
      bossAura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bossAura;
      ctx.beginPath();
      ctx.arc(bossX, bossY, bossAuraR, 0, Math.PI * 2);
      ctx.fill();

      const portraitR = 54;
      ctx.save();
      ctx.beginPath();
      ctx.arc(bossX, bossY, portraitR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      if (
        bossImgRef.current &&
        bossImgRef.current.complete &&
        bossImgRef.current.naturalWidth > 0
      ) {
        ctx.drawImage(
          bossImgRef.current,
          bossX - portraitR,
          bossY - portraitR,
          portraitR * 2,
          portraitR * 2
        );
      } else {
        ctx.fillStyle = pal.dark;
        ctx.fillRect(bossX - portraitR, bossY - portraitR, portraitR * 2, portraitR * 2);
      }
      if (fx.bossFlash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${Math.min(0.65, fx.bossFlash * 1.4)})`;
        ctx.fillRect(bossX - portraitR, bossY - portraitR, portraitR * 2, portraitR * 2);
      }
      ctx.restore();

      // Glowing Frame Ring around Boss 2D Portrait
      ctx.lineWidth = bossLowHp ? 4.5 : 3.5;
      ctx.strokeStyle =
        d.bossChargeTimer > 0
          ? "#fde047"
          : d.bossBurnTurns > 0
            ? "#fb923c"
            : bossLowHp
              ? "#f43f5e"
              : pal.glow;
      ctx.beginPath();
      ctx.arc(bossX, bossY, portraitR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bossX, bossY, portraitR + 6, t * 0.8, t * 0.8 + Math.PI * 1.35);
      ctx.stroke();
      ctx.restore();

      // Orbiting Burn Embers when Boss has Burn DoT active
      if (d.bossBurnTurns > 0 && d.status === "fighting") {
        ctx.save();
        for (let b = 0; b < 5; b++) {
          const ang = t * 4.5 + (Math.PI * 2 * b) / 5;
          const ex = bossX + Math.cos(ang) * (portraitR + 8);
          const ey = bossY + Math.sin(ang) * (portraitR + 8);
          ctx.fillStyle = b % 2 === 0 ? "#fb923c" : "#fde047";
          ctx.beginPath();
          ctx.arc(ex, ey, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Live Combo Counter Top-Left
      if (d.comboCount >= 2 && d.status === "fighting") {
        ctx.save();
        ctx.fillStyle = "#fde047";
        ctx.font = '900 15px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = "left";
        ctx.fillText(`×${d.comboCount} COMBO`, 14, 28);
        ctx.restore();
      }

      // Twin Wyrm Ultimate Energy Beam across Arena!
      if (fx.ultBeamFlash > 0) {
        const a = Math.min(1, fx.ultBeamFlash * 1.6);
        ctx.save();
        ctx.globalAlpha = a;
        const beamGrad = ctx.createLinearGradient(dragonX, dragonY, bossX, bossY);
        beamGrad.addColorStop(0, "#38bdf8");
        beamGrad.addColorStop(0.5, "#fde047");
        beamGrad.addColorStop(1, "#c084fc");
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 22 * a;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(dragonX + 20, dragonY);
        ctx.lineTo(bossX, bossY);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 8 * a;
        ctx.stroke();
        ctx.restore();
      }

      // Crimson & Gold Boss Heavy Attack Parry Ring
      if (d.bossChargeTimer > 0 && d.status === "fighting") {
        const frac = Math.max(0, Math.min(1, d.bossChargeTimer / Math.max(0.1, d.bossChargeMax)));
        const r = 48 + frac * 62;
        ctx.save();
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(bossX, bossY, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.8;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(bossX, bossY, 56, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#fde047";
        ctx.font = '900 14px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("⚡ PARRY WINDOW!", 280, 30);
        ctx.restore();
      }

      // Flying Projectile Orbs
      for (let i = fx.orbs.length - 1; i >= 0; i--) {
        const o = fx.orbs[i];
        o.ttl -= dt;
        if (o.ttl <= 0) {
          fx.orbs.splice(i, 1);
          continue;
        }
        const p = 1 - o.ttl / o.maxTtl;
        const ox = o.fromX + (o.toX - o.fromX) * p;
        const oy = o.fromY + (o.toY - o.fromY) * p - Math.sin(p * Math.PI) * 18;
        ctx.save();
        ctx.fillStyle = o.color;
        ctx.beginPath();
        ctx.arc(ox, oy, o.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ox, oy, o.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Animated Slash Arcs
      for (let i = fx.slashes.length - 1; i >= 0; i--) {
        const s = fx.slashes[i];
        s.ttl -= dt;
        if (s.ttl <= 0) {
          fx.slashes.splice(i, 1);
          continue;
        }
        const alpha = s.ttl / s.maxTtl;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 7 * alpha;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, s.radius, -0.95, 0.95);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5 * alpha;
        ctx.stroke();
        ctx.restore();
      }

      // Shockwaves
      for (let i = fx.waves.length - 1; i >= 0; i--) {
        const w = fx.waves[i];
        w.ttl -= dt;
        if (w.ttl <= 0) {
          fx.waves.splice(i, 1);
          continue;
        }
        const p = 1 - w.ttl / w.maxTtl;
        ctx.strokeStyle = w.color;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 3.2 * (1 - p);
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius + p * w.maxRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Sparks
      for (let i = fx.sparks.length - 1; i >= 0; i--) {
        const s = fx.sparks[i];
        s.ttl -= dt;
        if (s.ttl <= 0) {
          fx.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = s.ttl / s.maxTtl;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Floating Damage Numerals
      ctx.textAlign = "center";
      for (let i = fx.nums.length - 1; i >= 0; i--) {
        const n = fx.nums[i];
        n.ttl -= dt;
        if (n.ttl <= 0) {
          fx.nums.splice(i, 1);
          continue;
        }
        n.y += n.vy * dt;
        ctx.save();
        ctx.font = `900 ${Math.round(17 * n.scale)}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.globalAlpha = Math.min(1, (n.ttl / n.maxTtl) * 1.4);
        ctx.fillStyle = "#000000";
        ctx.fillText(n.text, n.x + 1.5, n.y + 1.5);
        ctx.fillStyle = n.color;
        ctx.fillText(n.text, n.x, n.y);
        ctx.restore();
      }

      // Victory Dramatic Golden Banner Overlay inside Arena
      if (d.status === "won") {
        ctx.save();
        ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#fde047";
        ctx.font = '900 22px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("★ BOSS VANQUISHED ★", 280, 224);
        ctx.restore();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      onClick={onTapStrike}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onTapStrike();
        }
      }}
      className="eadf-card relative w-full cursor-pointer select-none overflow-hidden border-amber-500/45 transition active:scale-[0.99]"
    >
      <canvas
        ref={canvasRef}
        className="block h-[195px] w-full sm:h-[235px]"
      />
    </div>
  );
};
