import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import { MobileHardwareTier, UrpConfigInput } from "../types/unity";
import {
  calculateUrpBudget,
  generateUrpBootstrapScript,
} from "../utils/urpCalculator";
import { CodeViewer } from "./CodeViewer";

interface UrpConfiguratorViewProps {
  onInspectInAnalyzer: (code: string) => void;
}

const DEFAULT_CONFIG: UrpConfigInput = {
  hardwareTier: "mid",
  targetFps: 60,
  renderScale: 0.85,
  msaa: 2,
  hdrEnabled: false,
  mainLightShadowResolution: 1024,
  shadowCascades: 1,
  additionalLightsMode: "per-vertex",
  opaqueTexture: false,
  depthTexture: false,
  srpBatcher: true,
};

export const UrpConfiguratorView: React.FC<UrpConfiguratorViewProps> = ({
  onInspectInAnalyzer,
}) => {
  const [config, setConfig] = useState<UrpConfigInput>(DEFAULT_CONFIG);

  const assessment = useMemo(() => calculateUrpBudget(config), [config]);
  const generatedScript = useMemo(
    () => generateUrpBootstrapScript(config),
    [config]
  );

  const applyHardwarePreset = (tier: MobileHardwareTier) => {
    if (tier === "low") {
      setConfig({
        hardwareTier: "low",
        targetFps: 30,
        renderScale: 0.75,
        msaa: 1,
        hdrEnabled: false,
        mainLightShadowResolution: 0,
        shadowCascades: 1,
        additionalLightsMode: "disabled",
        opaqueTexture: false,
        depthTexture: false,
        srpBatcher: true,
      });
    } else if (tier === "mid") {
      setConfig(DEFAULT_CONFIG);
    } else {
      setConfig({
        hardwareTier: "high",
        targetFps: 60,
        renderScale: 1.0,
        msaa: 4,
        hdrEnabled: true,
        mainLightShadowResolution: 2048,
        shadowCascades: 2,
        additionalLightsMode: "per-pixel",
        opaqueTexture: false,
        depthTexture: false,
        srpBatcher: true,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Quantitative Frame Time & Bandwidth Strip */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-base font-semibold text-slate-900">
              Bộ tính toán ngân sách khung hình URP & Băng thông GPU Di động (TBDR)
            </h2>
            <p className="text-xs text-slate-600">
              Cân chỉnh thông số UniversalRenderPipelineAsset cho kiến trúc
              Tile-Based Deferred Rendering trên Adreno, Mali và Apple GPU, tự
              động xuất mã C# khởi tạo tương ứng.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfig(DEFAULT_CONFIG)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Đặt lại cấu hình chuẩn</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 border-t border-slate-200 pt-4 gap-6">
          <div>
            <p className="text-xs text-slate-500">Ngân sách 1 khung hình</p>
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900">
              {assessment.frameBudgetMs.toFixed(2)} ms
            </p>
            <p className="text-[11px] text-slate-500 tabular-nums">
              Mục tiêu {config.targetFps} FPS
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Chi phí dựng hình ước tính</p>
            <p
              className={`mt-1 text-lg font-semibold font-mono tabular-nums ${
                assessment.headroomMs < 0 ? "text-red-600" : "text-slate-900"
              }`}
            >
              {assessment.estimatedGpuCostMs.toFixed(2)} ms
            </p>
            <p className="text-[11px] text-slate-500 tabular-nums">
              Dư địa CPU/Gameplay: {assessment.headroomMs.toFixed(2)} ms
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Rủi ro băng thông RAM/Tile</p>
            <p
              className={`mt-1 text-lg font-semibold ${
                assessment.bandwidthRisk === "Cao"
                  ? "text-red-600"
                  : assessment.bandwidthRisk === "Trung bình"
                  ? "text-amber-600"
                  : "text-emerald-700"
              }`}
            >
              {assessment.bandwidthRisk}
            </p>
            <p className="text-[11px] text-slate-500">
              {assessment.effectiveResolutionLabel}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Trần Draw Call khuyến nghị</p>
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900">
              &le; {assessment.recommendedMaxDrawCalls}
            </p>
            <p className="text-[11px] text-slate-500">
              {config.srpBatcher ? "Đã bật SRP Batcher" : "Chưa bật SRP Batcher"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Trần đa giác hiển thị</p>
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900">
              {assessment.recommendedMaxTrianglesK}k tris
            </p>
            <p className="text-[11px] text-slate-500">Trong khung nhìn Camera</p>
          </div>
        </div>
      </div>

      {/* Main Split: Interactive URP Controls vs Live Generated C# Script */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section
          aria-labelledby="urp-controls-heading"
          className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-5"
        >
          <h3
            id="urp-controls-heading"
            className="text-sm font-semibold text-slate-900"
          >
            Thiết lập thông số Universal Render Pipeline
          </h3>

          {/* Hardware Tier Preset */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Phân khúc phần cứng mục tiêu (áp dụng nhanh)
            </span>
            <div
              role="group"
              aria-label="Phân khúc phần cứng di động"
              className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {(
                [
                  { id: "low", label: "Máy yếu (2–3GB)" },
                  { id: "mid", label: "Tầm trung" },
                  { id: "high", label: "Cao cấp" },
                ] as const
              ).map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => applyHardwarePreset(tier.id)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    config.hardwareTier === tier.id
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>

          {/* Render Scale Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="urp-render-scale"
                className="text-xs font-medium text-slate-700"
              >
                URP Render Scale (Tỷ lệ độ phân giải 3D)
              </label>
              <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                {config.renderScale.toFixed(2)}x
              </span>
            </div>
            <input
              id="urp-render-scale"
              type="range"
              min="0.65"
              max="1.0"
              step="0.05"
              value={config.renderScale}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  renderScale: parseFloat(e.target.value),
                }))
              }
              className="w-full accent-slate-900"
            />
          </div>

          {/* Selects Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="urp-fps-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Khung hình mục tiêu (FPS)
              </label>
              <select
                id="urp-fps-select"
                value={config.targetFps}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    targetFps: Number(e.target.value) as 30 | 60 | 120,
                  }))
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-sky-600"
              >
                <option value={30}>30 FPS (Tiết kiệm pin)</option>
                <option value={60}>60 FPS (Chuẩn hành động)</option>
                <option value={120}>120 FPS (ProMotion / Gaming)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="urp-msaa-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Khử răng cưa (MSAA)
              </label>
              <select
                id="urp-msaa-select"
                value={config.msaa}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    msaa: Number(e.target.value) as 1 | 2 | 4,
                  }))
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-sky-600"
              >
                <option value={1}>Tắt (1x - Nhẹ nhất)</option>
                <option value={2}>2x MSAA (Chuẩn TBDR)</option>
                <option value={4}>4x MSAA (Tốn Tile RAM)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="urp-shadow-res"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Bóng đổ chính (Main Light)
              </label>
              <select
                id="urp-shadow-res"
                value={config.mainLightShadowResolution}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    mainLightShadowResolution: Number(e.target.value) as
                      | 0
                      | 512
                      | 1024
                      | 2048,
                  }))
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-sky-600"
              >
                <option value={0}>Tắt bóng động (Baked)</option>
                <option value={512}>512 px (Siêu nhẹ)</option>
                <option value={1024}>1024 px (Cân bằng)</option>
                <option value={2048}>2048 px (Sắc nét)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="urp-cascades-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Số tầng bóng (Cascades)
              </label>
              <select
                id="urp-cascades-select"
                value={config.shadowCascades}
                disabled={config.mainLightShadowResolution === 0}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    shadowCascades: Number(e.target.value) as 1 | 2 | 4,
                  }))
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-sky-600"
              >
                <option value={1}>1 Cascade (Di động)</option>
                <option value={2}>2 Cascades</option>
                <option value={4}>4 Cascades (Nặng CPU)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="urp-add-lights"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Chế độ đèn phụ (Additional Lights)
            </label>
            <select
              id="urp-add-lights"
              value={config.additionalLightsMode}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  additionalLightsMode: e.target.value as
                    | "disabled"
                    | "per-vertex"
                    | "per-pixel",
                }))
              }
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-sky-600"
            >
              <option value="disabled">Tắt hoàn toàn (Dùng Lightmap)</option>
              <option value="per-vertex">Per-Vertex (Nhẹ cho Fragment Shader)</option>
              <option value="per-pixel">Per-Pixel (Đẹp nhưng nặng Fillrate)</option>
            </select>
          </div>

          {/* Checkboxes for TBDR Bandwidth Flags */}
          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <span className="block text-xs font-semibold text-slate-800">
              Cờ băng thông bộ nhớ & Batching
            </span>

            <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer py-1">
              <span>Bật SRP Batcher (Gom nhóm trạng thái Shader)</span>
              <input
                type="checkbox"
                checked={config.srpBatcher}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    srpBatcher: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-slate-900 rounded"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer py-1">
              <span>Bật HDR Color Buffer</span>
              <input
                type="checkbox"
                checked={config.hdrEnabled}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    hdrEnabled: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-slate-900 rounded"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer py-1">
              <span>Camera Opaque Texture (_CameraOpaqueTexture)</span>
              <input
                type="checkbox"
                checked={config.opaqueTexture}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    opaqueTexture: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-slate-900 rounded"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer py-1">
              <span>Camera Depth Texture (_CameraDepthTexture)</span>
              <input
                type="checkbox"
                checked={config.depthTexture}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    depthTexture: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-slate-900 rounded"
              />
            </label>
          </div>

          {/* Warnings & Optimizations */}
          <div className="pt-3 border-t border-slate-200 space-y-2">
            {assessment.warnings.map((w, idx) => (
              <div
                key={`warn-${idx}`}
                className="flex items-start gap-2 text-xs text-amber-800 leading-relaxed"
              >
                <AlertTriangle
                  className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{w}</span>
              </div>
            ))}

            {assessment.optimizations.map((opt, idx) => (
              <div
                key={`opt-${idx}`}
                className="flex items-start gap-2 text-xs text-emerald-800 leading-relaxed"
              >
                <CheckCircle2
                  className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{opt}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Auto-generated UrpMobileBootstrap.cs */}
        <section
          aria-labelledby="urp-script-heading"
          className="xl:col-span-7 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3
              id="urp-script-heading"
              className="text-sm font-semibold text-slate-900"
            >
              Mã C# khởi tạo cấu hình URP tự động (UrpMobileBootstrap.cs)
            </h3>
            <span className="text-xs text-slate-500">
              Tự động đồng bộ theo thông số bên trái
            </span>
          </div>

          <CodeViewer
            fileName="UrpMobileBootstrap.cs"
            code={generatedScript}
            onInspectInAnalyzer={onInspectInAnalyzer}
            maxHeightClass="max-h-[620px]"
          />
        </section>
      </div>
    </div>
  );
};
