import React, { useEffect, useRef, useState } from "react";
import { SHRINE_UI_TEXT } from "../game/shrineI18n";
import type { AppLanguage, MinimapSnapshot } from "../game/shrineTypes";

interface MinimalistMinimapProps {
  snapshot: MinimapSnapshot | null;
  language: AppLanguage;
}

export const MinimalistMinimap: React.FC<MinimalistMinimapProps> = ({
  snapshot,
  language,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const t = SHRINE_UI_TEXT[language];
  const sizePx = expanded ? 156 : 110;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !snapshot) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== sizePx * dpr || canvas.height !== sizePx * dpr) {
      canvas.width = sizePx * dpr;
      canvas.height = sizePx * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const n = snapshot.gridSize;
    const cell = sizePx / n;

    ctx.fillStyle = "#080b12";
    ctx.fillRect(0, 0, sizePx, sizePx);

    // Subtle corridor / wall grid
    for (let z = 0; z < n; z++) {
      for (let x = 0; x < n; x++) {
        ctx.fillStyle =
          snapshot.grid[z][x] === 1
            ? "rgba(51, 65, 85, 0.72)"
            : "rgba(15, 23, 42, 0.92)";
        ctx.fillRect(x * cell, z * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }

    const px = (snapshot.playerX + 0.5) * cell;
    const pz = (snapshot.playerZ + 0.5) * cell;

    // Flashlight FOV cone (player forward is (-sin(yaw), -cos(yaw)))
    const fx = -Math.sin(snapshot.playerYaw);
    const fz = -Math.cos(snapshot.playerYaw);
    const angle = Math.atan2(fz, fx);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px, pz);
    ctx.arc(px, pz, cell * 3.8, angle - 0.52, angle + 0.52);
    ctx.closePath();
    ctx.fillStyle = snapshot.exitUnlocked
      ? "rgba(244, 63, 94, 0.18)"
      : "rgba(250, 204, 21, 0.16)";
    ctx.fill();
    ctx.restore();

    // Blue Seals
    for (const s of snapshot.seals) {
      if (s.collected) continue;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc((s.x + 0.5) * cell, (s.z + 0.5) * cell, Math.max(2.3, cell * 0.34), 0, Math.PI * 2);
      ctx.fill();
    }

    // Talismans
    for (const tal of snapshot.talismans) {
      if (tal.collected) continue;
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect((tal.x + 0.3) * cell, (tal.z + 0.3) * cell, Math.max(2.5, cell * 0.4), Math.max(2.5, cell * 0.4));
    }

    // Dragon Egg Diamond
    if (snapshot.egg && !snapshot.egg.collected) {
      const ex = (snapshot.egg.x + 0.5) * cell;
      const ez = (snapshot.egg.z + 0.5) * cell;
      const r = Math.max(3, cell * 0.42);
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(ex, ez - r);
      ctx.lineTo(ex + r, ez);
      ctx.lineTo(ex, ez + r);
      ctx.lineTo(ex - r, ez);
      ctx.closePath();
      ctx.fill();
    }

    // True Torii Gate
    {
      const gx = (snapshot.trueGate.x + 0.5) * cell;
      const gz = (snapshot.trueGate.z + 0.5) * cell;
      ctx.fillStyle = snapshot.exitUnlocked ? "#10b981" : "#64748b";
      ctx.strokeStyle = "#ecfdf5";
      ctx.lineWidth = 1;
      const r = Math.max(3.2, cell * 0.44);
      ctx.fillRect(gx - r, gz - r, r * 2, r * 2);
      ctx.strokeRect(gx - r, gz - r, r * 2, r * 2);
    }

    // Fake Mirage Gate (when not shattered)
    if (!snapshot.fakeGate.shattered) {
      const fxGate = (snapshot.fakeGate.x + 0.5) * cell;
      const fzGate = (snapshot.fakeGate.z + 0.5) * cell;
      ctx.fillStyle = "#f43f5e";
      const r = Math.max(2.4, cell * 0.34);
      ctx.fillRect(fxGate - r, fzGate - r, r * 2, r * 2);
    }

    // Shrine Warp Portals (purple rings)
    for (const wp of snapshot.warpPortals ?? []) {
      const wx = (wp.x + 0.5) * cell;
      const wz = (wp.z + 0.5) * cell;
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(wx, wz, Math.max(2.6, cell * 0.36), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Nearby / Radar monsters
    for (const m of snapshot.monsters) {
      ctx.fillStyle =
        m.type === "oni" ? "#ef4444" : m.type === "witch" ? "#d946ef" : "#38bdf8";
      ctx.beginPath();
      ctx.arc((m.x + 0.5) * cell, (m.z + 0.5) * cell, Math.max(2.2, cell * 0.32), 0, Math.PI * 2);
      ctx.fill();
    }

    // Player directional triangle arrow
    ctx.save();
    ctx.translate(px, pz);
    ctx.rotate(angle + Math.PI * 0.5);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#090b10";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -Math.max(4.5, cell * 0.58));
    ctx.lineTo(Math.max(3.4, cell * 0.44), Math.max(3.8, cell * 0.45));
    ctx.lineTo(-Math.max(3.4, cell * 0.44), Math.max(3.8, cell * 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [snapshot, sizePx]);

  if (!snapshot) return null;

  return (
    <button
      type="button"
      onClick={() => setExpanded((v) => !v)}
      title={t.minimapTitle}
      style={{ width: sizePx + 14 }}
      className="eadf-hud pointer-events-auto flex flex-col items-center p-1.5"
    >
      <div className="flex w-full items-center justify-between px-0.5 pb-1 text-[9px] font-bold tracking-wider text-amber-200">
        <span>{t.minimapTitle}</span>
        <span className="text-amber-400/75">{expanded ? "−" : "+"}</span>
      </div>
      <canvas
        ref={canvasRef}
        style={{ width: sizePx, height: sizePx }}
        className="rounded-md border border-amber-500/35"
      />
      <div className="mt-1 grid w-full grid-cols-2 gap-x-1 gap-y-0.5 text-[8.5px] leading-tight text-slate-400">
        <span className="flex items-center gap-1 truncate">
          <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
          {t.legendPlayer}
        </span>
        <span className="flex items-center gap-1 truncate">
          <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
          {t.legendSeal}
        </span>
        <span className="flex items-center gap-1 truncate">
          <span className="inline-block h-1.5 w-1.5 shrink-0 rotate-45 bg-yellow-300" />
          {t.legendEgg}
        </span>
        <span className="flex items-center gap-1 truncate">
          <span className="inline-block h-1.5 w-1.5 shrink-0 bg-emerald-400" />
          {t.legendGate}
        </span>
      </div>
    </button>
  );
};
